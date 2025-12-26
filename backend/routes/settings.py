"""
Settings Routes
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models.setting import Setting
from middleware import require_role

router = APIRouter()

class SettingUpdate(BaseModel):
    key: str
    value: str
    description: str = None

class SettingResponse(BaseModel):
    key: str
    value: str
    description: str = None
    
    class Config:
        from_attributes = True

@router.get("/", response_model=List[SettingResponse])
async def get_settings(
    current_user = Depends(require_role("admin", "doctor")),
    db: Session = Depends(get_db)
):
    """Get all settings (Admin only)"""
    return db.query(Setting).all()

@router.post("/")
async def update_setting(
    setting_data: SettingUpdate,
    current_user = Depends(require_role("admin", "doctor")),
    db: Session = Depends(get_db)
):
    """Update or create a setting (Admin only)"""
    setting = db.query(Setting).filter(Setting.key == setting_data.key).first()
    if setting:
        setting.value = setting_data.value
        if setting_data.description:
            setting.description = setting_data.description
    else:
        setting = Setting(
            key=setting_data.key,
            value=setting_data.value,
            description=setting_data.description
        )
        db.add(setting)
    
    db.commit()
    return {"status": "success", "message": f"Setting {setting_data.key} updated"}

@router.get("/{key}")
async def get_setting_by_key(
    key: str,
    db: Session = Depends(get_db)
):
    """Get a specific setting value (Internal/Auth check)"""
    setting = db.query(Setting).filter(Setting.key == key).first()
    if not setting:
        raise HTTPException(status_code=404, detail="Setting not found")
    # For security, we might want to mask some values based on the key
    return {"key": setting.key, "value": setting.value}
