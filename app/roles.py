from fastapi import Depends, HTTPException

from app.auth_dependency import get_current_user


def admin_required(
    user=Depends(get_current_user)
):

    if user["role"] != "admin":

        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return user

def analyst_required(
        user = Depends(get_current_user)
):
    if user["role"] not in ["admin", "analyst"]:
        raise HTTPException(
            status_code = 403,
            datail = "Analyst access required"
        )
    return user