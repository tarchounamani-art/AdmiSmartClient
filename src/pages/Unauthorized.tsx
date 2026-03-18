import { Link } from "react-router-dom";

export default function Unauthorized() {
    return (
        <div className="container py-5">
            <div className="row justify-content-center">
                <div className="col-12 col-md-8 col-lg-6">
                    <div className="card shadow-sm">
                        <div className="card-body text-center">
                            <h1 className="h3">Unauthorized</h1>
                            <p className="text-muted">You do not have permission to view this page.</p>
                            <Link to="/login" className="btn btn-primary">
                                Go to Login
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
