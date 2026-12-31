from fastapi import HTTPException, Cookie
from typing_extensions import Annotated
from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import Depends
from database import get_db
from models import User, Role, RolePermission, Permission, Session




def get_role_permissions(db, role_id: int) -> list:
    """Permission names of a role, in one query."""
    rows = (
        db.query(Permission.name)
        .join(RolePermission, RolePermission.permission_id == Permission.id)
        .filter(RolePermission.role_id == role_id)
        .order_by(Permission.id)
        .all()
    )
    return [row.name for row in rows]


def get_user_from_session(
    SESSION: Annotated[str, Cookie()] = None, db: Session = Depends(get_db)
):
    if not SESSION:
        raise HTTPException(status_code=401, detail="Invalid session token")

    session = db.query(Session).filter(Session.id == SESSION).first()
    if session is None:
        raise HTTPException(status_code=401, detail="Invalid session token")
    else:
        # check expiration
        if session.expires < datetime.now().timestamp():
            print(f"Session expired: {session.expires} < {datetime.now().timestamp()}")
            raise HTTPException(status_code=401, detail="Session token expired")

        else:
            user = db.query(User).filter(User.id == session.user_id).first()
            role = db.query(Role).filter(Role.id == user.role_id).first()
            permissions = get_role_permissions(db, role.id)

            return {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "role": {"id": role.id, "name": role.name, "permissions": permissions},
            }
