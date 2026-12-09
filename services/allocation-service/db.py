
import psycopg2

def get_connection():
    return psycopg2.connect(
        host="localhost",
        port="5432",
        database="inventori_pupuk_db",
        user="postgres",
        password="Wafiya"
    )
