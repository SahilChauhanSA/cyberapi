from fastapi import HTTPException

def require_role(required_roles):

    def role_checker(user):

        if user["role"] not in required_roles:

            raise HTTPException(
                status_code=403,
                detail="Access denied"
            )

        return user

    return role_checker