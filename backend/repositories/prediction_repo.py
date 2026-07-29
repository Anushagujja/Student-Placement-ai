from models import Prediction, Resume, Roadmap
from repositories.base import BaseRepository

class PredictionRepository(BaseRepository):
    
    def get_by_id(self, pred_id):
        return Prediction.query.get(pred_id)
        
    def get_by_student_id(self, student_id, search_query='', placed_filter=''):
        query = Prediction.query.filter_by(student_id=student_id)
        
        if placed_filter == '1':
            query = query.filter_by(is_placed=1)
        elif placed_filter == '0':
            query = query.filter_by(is_placed=0)
            
        if search_query:
            query = query.filter(Prediction.expected_role.ilike(f'%{search_query}%'))
            
        return query.order_by(Prediction.created_at.desc()).all()
        
    def create_prediction(self, prediction_instance):
        self.session.add(prediction_instance)
        self.session.flush()
        return prediction_instance
        
    def get_all_predictions(self):
        return Prediction.query.order_by(Prediction.created_at.desc()).all()
        
    def create_resume_analysis(self, resume_instance):
        self.session.add(resume_instance)
        self.session.flush()
        return resume_instance
        
    def get_resume_by_student_id(self, student_id):
        return Resume.query.filter_by(student_id=student_id).order_by(Resume.analyzed_at.desc()).first()
        
    def get_roadmap_by_student_id(self, student_id):
        return Roadmap.query.filter_by(student_id=student_id).first()
        
    def create_roadmap(self, roadmap_instance):
        self.session.add(roadmap_instance)
        self.session.flush()
        return roadmap_instance
