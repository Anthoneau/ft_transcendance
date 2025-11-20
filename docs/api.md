# API docs
## users
### How to reach it
```
    users:3000
```
### Calls
```
POST /verify_password
responses:
    code: 200 {valid: "true"}
    code: 401 { "valid": false, "error": "Invalid password" }
```
```
POST '/register'
response:
    code 409 { error: 'username_taken', message: 'The username is already used' }
    code 409 { error: 'email_taken', message: 'The email is already used' }
    code 409 { error: 'constraint_violation', message: 'User already exists' }
    code 500 { error: 'internal_error', message: 'Could not register user' }
    code 201 { response: 'new user registered' }
```
## auth
### How to reach it
```
auth:3000
```
### Calls
```
POST /login
response:
    code 400: { error: 'email required' }
    code 400: { error: 'password required'}
    code 403: { error: 'wrong email or password}
    code 500 : { error: 'internal_error', message: 'Server misconfiguration' }
    code - : send back the jwt as a token
```
```
POST jwt_check
response:
    code 500: { error: 'internal_error', message: 'Server misconfiguration' }
    code 401: { error: 'unauthorized', message: 'No token provided' }
    code 403: { error: 'forbidden', message: 'Invalid token' }
    code 200: { email: user_email }
```