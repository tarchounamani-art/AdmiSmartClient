import { Link } from "react-router-dom";

export default function Unauthorized() {
    return (
        <div className="">
            <div className="">
                <div className="">
                    <div className="">
                        <div className="">
                            <h1 className="">Unauthorized</h1>
                            <p className="">You do not have permission to view this page.</p>
                            <Link to="/login" className="">
                                Go to Login
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
