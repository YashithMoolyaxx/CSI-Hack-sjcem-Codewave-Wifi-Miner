from dotenv import load_dotenv
import os

load_dotenv()
print(os.getenv("SUPABASE_URL"))
print(os.getenv("SUPABASE_ANON_KEY"))
