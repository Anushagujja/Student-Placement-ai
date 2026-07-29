from models import Company, Course
from repositories.base import BaseRepository

class AssetRepository(BaseRepository):
    
    def get_company_by_id(self, comp_id):
        return Company.query.get(comp_id)
        
    def get_company_by_name(self, name):
        return Company.query.filter_by(name=name).first()
        
    def get_all_companies(self):
        return Company.query.all()
        
    def create_company(self, company_instance):
        self.session.add(company_instance)
        self.session.flush()
        return company_instance
        
    def get_course_by_id(self, course_id):
        return Course.query.get(course_id)
        
    def get_all_courses(self):
        return Course.query.all()
        
    def create_course(self, course_instance):
        self.session.add(course_instance)
        self.session.flush()
        return course_instance
