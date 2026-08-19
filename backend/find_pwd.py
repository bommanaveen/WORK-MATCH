import pymysql
from decouple import config

passwords = ['', 'root', 'password', 'admin', '1234', '123456', 'Mysql@123']

def try_passwords():
    db_name = config('DB_NAME', default='workmatch_db')
    db_user = config('DB_USER', default='root')
    db_host = config('DB_HOST', default='localhost')
    db_port = config('DB_PORT', default=3306, cast=int)

    for pwd in passwords:
        try:
            connection = pymysql.connect(
                host=db_host,
                user=db_user,
                password=pwd,
                port=db_port
            )
            print(f"SUCCESS: Found working password: '{pwd}'")
            connection.close()
            return pwd
        except Exception as e:
            pass
    return None

if __name__ == "__main__":
    found = try_passwords()
    if found is not None:
        # Update .env file
        env_path = '.env'
        with open(env_path, 'r') as f:
            lines = f.readlines()
        
        with open(env_path, 'w') as f:
            for line in lines:
                if line.startswith('DB_PASSWORD='):
                    f.write(f'DB_PASSWORD={found}\n')
                else:
                    f.write(line)
        print("Updated .env with working password.")
    else:
        print("FAILURE: No common password worked.")
