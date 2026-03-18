// src/components/PrivateRoute.tsx
import { Navigate, Outlet } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";



type PrivateRouteProps = {
    allowedRoles?: string[];
};


export default function PrivateRoute({ allowedRoles }: PrivateRouteProps) {
    const { user, isLoading } = useContext(AuthContext);

    // while checking authentication, render nothing (or a loader)
    if (isLoading) return <div>Loading...</div>;


    // 1) Not logged in → redirect to login
    if (!user) return <Navigate to="/login" replace />;

    // 2️ Logged in but role not allowed → redirect to unauthorized page
    if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/unauthorized" replace />;


    // 3️ Authorized → render the nested routes
    return <Outlet />;
}