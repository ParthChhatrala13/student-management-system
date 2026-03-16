from pydantic_settings import BaseSettings
from pydantic_settings import SettingsConfigDict
from pathlib import Path

class Settings(BaseSettings):
    URL : str
    OTP_EXPIRE_MINUTES : int
    SECRET_KEY : str
    ALGORITHM: str
    ACCESS_TOKEN_EXPIRE_MINUTES: int
    ACCESS_TOKEN_EXPIRE_DAYS: int
    EMAIL_ADDRESS: str
    EMAIL_PASSWORD: str
    CREATE_RESET_TOKEN_MINUTES:int

    model_config = SettingsConfigDict(
        env_file=str(Path(__file__).resolve().parent.parent / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )
        
        
settings = Settings()
    
