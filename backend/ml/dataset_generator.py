import numpy as np
import pandas as pd

def generate_student_dataset(num_samples=2000, seed=42):
    np.random.seed(seed)
    
    # Generate features
    cgpa = np.random.uniform(6.0, 10.0, num_samples)
    iq_score = np.random.normal(110, 10, num_samples).clip(80, 140)
    communication_skills = np.random.choice([1, 2, 3, 4, 5], num_samples, p=[0.1, 0.2, 0.4, 0.2, 0.1])
    technical_skills = np.random.choice([1, 2, 3, 4, 5], num_samples, p=[0.1, 0.2, 0.35, 0.25, 0.1])
    coding_score = np.random.normal(65, 15, num_samples).clip(0, 100)
    internships = np.random.choice([0, 1, 2, 3], num_samples, p=[0.5, 0.35, 0.1, 0.05])
    projects = np.random.choice([0, 1, 2, 3, 4, 5], num_samples, p=[0.1, 0.3, 0.3, 0.15, 0.1, 0.05])
    hackathons = np.random.choice([0, 1, 2, 3, 4, 5], num_samples, p=[0.6, 0.2, 0.1, 0.05, 0.03, 0.02])
    leadership = np.random.choice([0, 1], num_samples, p=[0.75, 0.25])
    problem_solving = np.random.choice([1, 2, 3, 4, 5], num_samples, p=[0.1, 0.2, 0.4, 0.2, 0.1])
    aptitude_score = np.random.normal(70, 12, num_samples).clip(0, 100)
    attendance = np.random.uniform(65, 100, num_samples)
    certifications = np.random.choice([0, 1, 2, 3, 4, 5], num_samples, p=[0.4, 0.3, 0.15, 0.08, 0.05, 0.02])
    soft_skills = np.random.choice([1, 2, 3, 4, 5], num_samples, p=[0.1, 0.2, 0.4, 0.2, 0.1])
    
    # Calculate a composite placement score to assign labels realistically
    # Max score is: (10*10)*0.25 + (100/10)*0.2 + (5*2)*0.15 + (5*2)*0.1 + (5*2)*0.1 + (3*3)*0.1 + (5*1)*0.05 + (1*2)*0.05
    # = 25 + 20 + 1.5 + 1.0 + 1.0 + 0.9 + 0.25 + 0.1 = 49.75
    # Let's normalize it a bit:
    score = (
        (cgpa * 2.5) +  # max 25
        (coding_score * 0.2) +  # max 20
        (technical_skills * 1.5) +  # max 7.5
        (communication_skills * 1.0) +  # max 5
        (projects * 1.5) +  # max 7.5
        (internships * 2.0) +  # max 6
        (hackathons * 0.8) +  # max 4
        (leadership * 2.0) +  # max 2
        (aptitude_score * 0.1) +  # max 10
        (attendance * 0.05)  # max 5
    )
    
    # Let's threshold placement
    # Median score will be around 45-50.
    # We will add some noise to make it realistic
    noise = np.random.normal(0, 3.5, num_samples)
    final_score = score + noise
    
    # Threshold for placement (e.g. 52.0)
    placed = (final_score >= 50.0).astype(int)
    
    # Create DataFrame
    df = pd.DataFrame({
        'cgpa': np.round(cgpa, 2),
        'iq_score': np.round(iq_score).astype(int),
        'communication_skills': communication_skills,
        'technical_skills': technical_skills,
        'coding_score': np.round(coding_score).astype(int),
        'internships': internships,
        'projects': projects,
        'hackathons': hackathons,
        'leadership': leadership,
        'problem_solving': problem_solving,
        'aptitude_score': np.round(aptitude_score).astype(int),
        'attendance': np.round(attendance, 1),
        'certifications': certifications,
        'soft_skills': soft_skills,
        'placed': placed
    })
    
    return df

if __name__ == '__main__':
    df = generate_student_dataset()
    df.to_csv('synthetic_student_data.csv', index=False)
    print("Dataset generated successfully!")
    print(df['placed'].value_counts(normalize=True))
