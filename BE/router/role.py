from models import Role, User, RolePermission, Permission
import database
from fastapi import Depends, APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from fastapi.responses import JSONResponse
from typing import List
from middleware import permission_required

router = APIRouter(
    prefix="/api/rbac",
    tags=["role"],
    responses={404: {"description": "Route not found"}},
)


ADMIN_ROLE, JOB_SEEKER_ROLE = 0, 2
BUILT_IN_ROLES = {0, 1, 2}  # ADMIN, INTERVIEWER, JOB_SEEKER


class RoleRequest(BaseModel):
    name: str


@router.post("/createRole")
def create_role(
    role: RoleRequest,
    user: User = Depends(permission_required("CREATE_ROLE")),
    db: Session = Depends(database.get_db),
):
    db.query(Role.id).with_for_update().all()  # one role change at a time, so new ids never clash
    if db.query(Role).filter(Role.name == role.name).first():
        raise HTTPException(status_code=400, detail="A role with this name already exists")
    latest_id = db.query(Role).order_by(Role.id.desc()).first()
    db.add(Role(id=latest_id.id + 1, name=role.name))
    db.commit()
    return JSONResponse(
        status_code=201, content={"message": "Role created successfully"}
    )


@router.put("/updateRole/{role_id}")
def update_role(
    role_id: int,
    role: RoleRequest,
    user: User = Depends(permission_required("UPDATE_ROLE")),
    db: Session = Depends(database.get_db),
):
    if role_id in BUILT_IN_ROLES:
        raise HTTPException(status_code=400, detail="Built-in roles cannot be renamed")
    if db.query(Role).filter(Role.name == role.name, Role.id != role_id).first():
        raise HTTPException(status_code=400, detail="A role with this name already exists")
    db.query(Role).filter(Role.id == role_id).update({"name": role.name})
    db.commit()
    return JSONResponse(
        status_code=200, content={"message": "Role updated successfully"}
    )


class DeleteRoleRequest(BaseModel):
    role_id: int


@router.delete("/deleteRole")
def delete_role(
    role: DeleteRoleRequest,
    user: User = Depends(permission_required("DELETE_ROLE")),
    db: Session = Depends(database.get_db),
):
    role_id = role.role_id
    if role_id in BUILT_IN_ROLES:
        raise HTTPException(status_code=400, detail="Built-in roles cannot be deleted")
    db.query(RolePermission).filter(RolePermission.role_id == role_id).delete()
    db.query(User).filter(User.role_id == role_id).update({"role_id": JOB_SEEKER_ROLE})
    db.query(Role).filter(Role.id == role_id).delete()
    db.commit()
    return JSONResponse(
        status_code=200, content={"message": "Role deleted successfully"}
    )


class PermissionRequest(BaseModel):
    name: str
    category: str


@router.post("/createPermission")
def create_permission(
    permission: PermissionRequest,
    user: User = Depends(permission_required("CREATE_PERMISSION")),
    db: Session = Depends(database.get_db),
):
    latest_id = db.query(Permission).order_by(Permission.id.desc()).first()

    db.add(
        Permission(
            id=latest_id.id + 1, name=permission.name, category=permission.category
        )
    )
    db.commit()
    return JSONResponse(
        status_code=201, content={"message": "Permission created successfully"}
    )


class RolePermissionRequest(BaseModel):
    role_id: int
    permissions: List[int]


@router.put("/permissions")
def edit_role_permissions(
    role_permissions: RolePermissionRequest,
    user: User = Depends(permission_required("ASSIGN_ROLE_PERMISSION")),
    db: Session = Depends(database.get_db),
):
    db.query(Role.id).with_for_update().all()  # one role change at a time, so new ids never clash
    already_assigned_ids = set(
        rp.permission_id
        for rp in db.query(RolePermission.permission_id)
        .filter(RolePermission.role_id == role_permissions.role_id)
        .all()
    )

    removed_ids = already_assigned_ids - set(role_permissions.permissions)
    if removed_ids and role_permissions.role_id == ADMIN_ROLE:
        raise HTTPException(status_code=400, detail="Permissions cannot be removed from ADMIN")
    if removed_ids:
        db.query(RolePermission).filter(
            RolePermission.role_id == role_permissions.role_id,
            RolePermission.permission_id.in_(removed_ids),
        ).delete()

    # Get permissions for validation
    db.query(Permission.name)\
        .filter(Permission.id.in_(role_permissions.permissions))\
        .all()

    max_id = db.query(RolePermission.id).order_by(RolePermission.id.desc()).first()
    next_id = max_id.id + 1 if max_id else 1

    new_permissions = []
    for permission_id in role_permissions.permissions:
        if permission_id not in already_assigned_ids:
            new_permissions.append(
                RolePermission(
                    id=next_id,
                    role_id=role_permissions.role_id,
                    permission_id=permission_id,
                )
            )
            next_id += 1

    if new_permissions:
        db.bulk_save_objects(new_permissions)
    db.commit()

    return JSONResponse(
        status_code=200, content={"message": "Role permissions updated successfully"}
    )


@router.get("/listAllRoles")
def get_roles(
    user: User = Depends(permission_required("LIST_ALL_ROLES")),
    db: Session = Depends(database.get_db),
):
    roles = db.query(Role).order_by(Role.id).all()
    names_by_role = {}
    for role_id, name in (
        db.query(RolePermission.role_id, Permission.name)
        .join(Permission, Permission.id == RolePermission.permission_id)
        .order_by(Permission.id)
    ):
        names_by_role.setdefault(role_id, []).append(name)
    response = []
    for role in roles:
        permissions = names_by_role.get(role.id, [])

        response.append({"id": role.id, "name": role.name, "permissions": permissions})

    return JSONResponse(status_code=200, content=response)


@router.get("/listAllPermissions")
def list_permissions(
    user: User = Depends(permission_required("LIST_ALL_PERMISSIONS")),
    db: Session = Depends(database.get_db),
):
    permissions = db.query(Permission).all()
    response = []
    for permission in permissions:
        response.append(
            {
                "id": permission.id,
                "name": permission.name,
                "category": permission.category,
            }
        )

    categories = set([p.category for p in permissions])
    category_response = []
    for category in categories:
        category_permission = []
        for p in permissions:
            if p.category == category:
                category_permission.append({"id": p.id, "name": p.name})

        category_response.append(
            {"category": category, "permissions": category_permission}
        )

    return JSONResponse(status_code=200, content=category_response)
