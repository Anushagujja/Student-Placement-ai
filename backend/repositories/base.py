from models import db

class BaseRepository:
    """Base repository providing generic CRUD operations and database session access"""
    
    def __init__(self):
        self.db = db
        self.session = db.session

    def save(self, model_instance):
        self.session.add(model_instance)
        self.session.commit()
        return model_instance

    def delete(self, model_instance):
        self.session.delete(model_instance)
        self.session.commit()
        
    def commit(self):
        self.session.commit()
        
    def rollback(self):
        self.session.rollback()
