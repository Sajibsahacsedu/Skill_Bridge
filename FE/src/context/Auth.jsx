import { useState , useEffect , useContext , createContext } from "react";
import axios from "axios";

axios.defaults.withCredentials = true;

const AuthContext = createContext();

const AuthProvider = ({ children }) => {
    // Read synchronously so a page refresh doesn't look logged out.
    const [auth, setAuth] = useState(() => {
        try {
            return { user: JSON.parse(localStorage.getItem("user")) };
        } catch {
            return { user: null };
        }
    });
    // If the server session has ended, log out here too.
    useEffect(() => {
        if (!auth.user) return;
        fetch(`${import.meta.env.VITE_APP_API}/api/auth/me`, { credentials: "include" })
            .then((res) => { if (res.status === 401) setAuth({ user: null }); })
            .catch(() => {});
    }, []);

    useEffect(() => {
        if(auth.user){
            localStorage.setItem("user", JSON.stringify(auth.user));
        }else{
            localStorage.removeItem("user");
        }
    }, [auth])

    return (
        <AuthContext.Provider value={{ auth, setAuth }}>
            {children}
        </AuthContext.Provider>
    );
};

const useAuth = () => useContext(AuthContext);
export { AuthProvider , useAuth }


