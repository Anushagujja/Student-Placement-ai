import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Initialize Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)

def generate_career_advice(student_profile, prediction_results):
    """
    Generates personalized career recommendations and roadmaps using Gemini API,
    or falls back to a structured rule-based mock generator if the API is unavailable.
    """
    prompt = f"""
    You are a professional Career Advisor AI specializing in technical and non-technical student placement.
    A student has the following profile:
    - Name: {student_profile.get('name', 'N/A')}
    - CGPA: {student_profile.get('cgpa', 'N/A')}
    - Department & Branch: {student_profile.get('department', 'N/A')} - {student_profile.get('branch', 'N/A')}
    - Current Semester: {student_profile.get('current_semester', 'N/A')}
    - Skills: {', '.join(student_profile.get('skills', []))}
    - Projects: {json.dumps(student_profile.get('projects', []))}
    - Internships: {json.dumps(student_profile.get('internships', []))}
    - Placement Probability: {prediction_results.get('probability', 0.5) * 100:.1f}%
    - Placed Status Prediction: {'Placed' if prediction_results.get('is_placed', 0) == 1 else 'Not Placed'}
    - Key Weak Areas (Negative features in explanation): {json.dumps([k for k, v in prediction_results.get('explanation', {}).items() if v < 0])}

    Analyze this profile and generate a comprehensive career recommendation.
    You MUST respond in JSON format ONLY, matching this schema exactly:
    {{
        "missing_skills": ["skill1", "skill2", "skill3"],
        "improvement_areas": ["area1", "area2"],
        "career_suggestions": ["path1", "path2"],
        "job_roles": ["role1", "role2"],
        "recommended_certifications": ["cert1", "cert2"],
        "expected_timeline": "string detailing estimated timeline for preparation, e.g. '3-6 months'",
        "roadmap_30": ["task1", "task2", "task3"],
        "roadmap_60": ["task1", "task2", "task3"],
        "roadmap_90": ["task1", "task2", "task3"]
    }}
    Do not add markdown formatting or backticks around the JSON. Output only valid JSON.
    """
    
    # Try calling Gemini
    if GEMINI_API_KEY:
        try:
            model = genai.GenerativeModel('gemini-1.5-flash')
            response = model.generate_content(prompt)
            text = response.text.strip()
            
            # Clean up potential markdown formatting block
            if text.startswith("```json"):
                text = text[7:]
            if text.endswith("```"):
                text = text[:-3]
            text = text.strip()
            
            data = json.loads(text)
            return data
        except Exception as e:
            print(f"Gemini API Error: {e}. Falling back to rule-based advice.")
            
    # Fallback rule-based generator
    return get_fallback_advice(student_profile, prediction_results)


def get_fallback_advice(student_profile, prediction_results):
    """
    A smart rule-based fallback advice generator.
    """
    skills = [s.lower() for s in student_profile.get('skills', [])]
    cgpa = student_profile.get('cgpa', 8.0)
    
    missing_skills = []
    improvement_areas = []
    career_suggestions = []
    job_roles = []
    recommended_certifications = []
    
    # Determine career path and gaps
    is_coding = any(s in skills for s in ['python', 'java', 'c++', 'javascript', 'dsa', 'react', 'node'])
    
    if is_coding:
        job_roles = ["Software Engineer", "Frontend Developer", "Backend Developer"]
        career_suggestions = ["Software Engineering", "Full-Stack Development"]
        if 'dsa' not in skills:
            missing_skills.append("Data Structures and Algorithms (DSA)")
            improvement_areas.append("Problem solving and coding speed on LeetCode/HackerRank")
        if 'react' not in skills and 'javascript' not in skills:
            missing_skills.append("Web Development Frameworks (React/Node.js)")
            improvement_areas.append("Building full-stack web applications")
        recommended_certifications = ["AWS Certified Developer", "Meta Front-End Developer Professional Certificate"]
    else:
        job_roles = ["Data Analyst", "Business Analyst", "Quality Analyst"]
        career_suggestions = ["Data Analytics", "Product Management"]
        missing_skills.append("SQL and Database Management")
        missing_skills.append("Data Visualization (Tableau/Power BI)")
        improvement_areas.append("Analytical thinking and statistical reasoning")
        recommended_certifications = ["Google Data Analytics Professional Certificate", "Microsoft Power BI Data Analyst"]

    # CGPA Gaps
    if cgpa < 7.5:
        improvement_areas.append("Improve academic score/CGPA in upcoming semesters to clear eligibility cutoffs")
        
    # Communication gaps
    if 'communication' not in skills:
        missing_skills.append("Verbal Communication & Public Speaking")
        improvement_areas.append("Mock interview practice and soft skills development")
        recommended_certifications.append("Toastmasters Public Speaking certificate")

    # Add defaults if lists are empty
    if not missing_skills:
        missing_skills = ["System Design", "Cloud Computing (AWS/Azure)", "Advanced DBMS"]
    if not improvement_areas:
        improvement_areas = ["Participating in hackathons", "Mock interview practice"]
    if not recommended_certifications:
        recommended_certifications = ["AWS Cloud Practitioner", "Oracle Certified Java Associate"]

    # Timeline
    expected_timeline = "3 Months of focused preparation" if cgpa >= 8.0 else "6 Months of intense skill building"
    
    # Roadmap items
    roadmap_30 = [
        f"Master the core missing technical skill: {missing_skills[0]}",
        "Solve 2 practice coding problems daily on platforms like LeetCode",
        "Refactor your primary project and push it to GitHub"
    ]
    roadmap_60 = [
        f"Start learning secondary gaps: {missing_skills[1] if len(missing_skills)>1 else 'System Design'}",
        "Complete 3 full mock interviews focused on technical questions",
        f"Apply for the certification: {recommended_certifications[0]}"
    ]
    roadmap_90 = [
        "Conduct mock HR interviews emphasizing communication skills",
        "Prepare custom resume drafts tailored to target job roles",
        "Participate in a coding challenge/hackathon to test your skills"
    ]

    return {
        "missing_skills": missing_skills,
        "improvement_areas": improvement_areas,
        "career_suggestions": career_suggestions,
        "job_roles": job_roles,
        "recommended_certifications": recommended_certifications,
        "expected_timeline": expected_timeline,
        "roadmap_30": roadmap_30,
        "roadmap_60": roadmap_60,
        "roadmap_90": roadmap_90
    }


def generate_interview_questions(role, difficulty):
    """
    Generates tailored interview questions and model answers using Gemini,
    or falls back to a comprehensive pre-defined repository.
    """
    prompt = f"""
    You are an interviewer compiling a technical test.
    Generate 25 interview questions with detail answers for a student preparing for:
    - Role: {role}
    - Difficulty: {difficulty}
    Include a mix of Technical, HR, Coding, and Behavioral questions.
    
    You MUST respond in JSON format ONLY, matching this schema:
    [
        {{
            "id": 1,
            "type": "Technical/Coding/HR/Behavioral",
            "question": "string containing question",
            "answer": "string containing detailed model answer"
        }}
    ]
    Do not add markdown formatting or backticks around the JSON. Output only valid JSON.
    """
    
    if GEMINI_API_KEY:
        try:
            model = genai.GenerativeModel('gemini-1.5-flash')
            response = model.generate_content(prompt)
            text = response.text.strip()
            
            if text.startswith("```json"):
                text = text[7:]
            if text.endswith("```"):
                text = text[:-3]
            text = text.strip()
            
            return json.loads(text)
        except Exception as e:
            print(f"Gemini Interview Prep API Error: {e}. Using pre-defined repository.")
            
    # Mock questions database fallback
    return get_fallback_interview_questions(role, difficulty)


def get_fallback_interview_questions(role, difficulty):
    role_lower = role.lower()
    
    # Extract company name or use the role name as default context
    company_name = None
    for c in ["google", "microsoft", "amazon", "tcs", "infosys", "accenture"]:
        if c in role_lower:
            company_name = c.capitalize()
            break
            
    context = company_name if company_name else role
    
    # 25 templates (10 Technical, 5 Coding, 5 HR, 5 Behavioral)
    templates = [
        # Technical (10 questions)
        {
            "type": "Technical",
            "question": f"How would you design a distributed rate limiter for a search API at {context}?",
            "answer": f"A distributed rate limiter at {context} can be designed using Redis with a token bucket or sliding window log algorithm. Redis provides atomic operations (like INCR and EXPIRE) and extremely low-latency. Requests route through a load balancer to API gateways that query the central Redis cache. We can optimize this by caching token balances locally at individual gateway instances and syncing periodically using a batching model."
        },
        {
            "type": "Technical",
            "question": f"What database indexing strategies would you use for a high-traffic read-heavy service at {context}?",
            "answer": f"For read-heavy services at {context}, I would use B-Tree indexes on primary search columns, composite indexes for queries with multiple filters, and covering indexes to retrieve data directly from the index. Additionally, implementing read replicas and caching layers like Redis would reduce database load."
        },
        {
            "type": "Technical",
            "question": f"Explain the difference between SQL and NoSQL databases, and when {context} should use each.",
            "answer": f"SQL databases are relational, table-based, and follow ACID properties, making them suitable for structured transaction systems. NoSQL databases are non-relational (document, key-value, graph) and scale horizontally, ideal for unstructured, high-throughput data like user sessions or activity feeds at {context}."
        },
        {
            "type": "Technical",
            "question": f"What is normalization in SQL and when should {context} choose to denormalize?",
            "answer": f"Normalization reduces redundancy and improves data integrity (1NF, 2NF, 3NF). {context} should choose to denormalize (introducing redundant data) to optimize query read performance in large-scale analytical systems by avoiding expensive multi-table joins."
        },
        {
            "type": "Technical",
            "question": f"Explain the concept of microservices architecture and how {context} ensures service-to-service communication security.",
            "answer": f"Microservices split applications into small, independent, deployable services. Service communication is secured using mTLS (mutual TLS) for encryption and authentication, API Gateways for request validation, and OAuth2/JWT tokens for authorization."
        },
        {
            "type": "Technical",
            "question": "How do you handle page faults and virtual memory paging in operating systems?",
            "answer": "When a requested page is not in RAM, a page fault interrupt is triggered. The OS locates the page on disk, frame-swaps if physical memory is full (using policies like LRU), loads the page into a physical frame, updates page tables, and restarts the instruction."
        },
        {
            "type": "Technical",
            "question": "What is the difference between abstract classes and interfaces in object-oriented design?",
            "answer": "Abstract classes can hold instance variables, define concrete methods, and support single inheritance. Interfaces define a contract (default/static methods only in modern languages), cannot hold instance state, and support multiple inheritance."
        },
        {
            "type": "Technical",
            "question": f"How would you design the backend storage for a shopping cart service at {context}?",
            "answer": f"A shopping cart requires high availability and low latency. Using a key-value or document NoSQL database like DynamoDB or Redis with Customer ID as the partition key is ideal for fast reads/writes."
        },
        {
            "type": "Technical",
            "question": "What are IaaS, PaaS, and SaaS, and how do they relate to cloud deployments?",
            "answer": "IaaS provides bare virtual infrastructure (servers/storage). PaaS provides runtime platforms for developers (managed databases/servers). SaaS delivers ready-to-use software applications over the web."
        },
        {
            "type": "Technical",
            "question": "Explain the difference between synchronous and asynchronous tasks, and how to implement task queues.",
            "answer": "Synchronous tasks block execution until complete. Asynchronous tasks run in the background, notifying completion via callbacks/promises. Task queues like Celery with RabbitMQ/Redis are used to defer heavy processing."
        },

        # Coding (5 questions)
        {
            "type": "Coding",
            "question": "Write a function to check if a string is a palindrome in O(N) time.",
            "answer": "A palindrome reads same forwards/backwards. Python implementation: `def is_palindrome(s): s = s.lower(); return s == s[::-1]`. This reverses the string in O(N) time."
        },
        {
            "type": "Coding",
            "question": "Find two numbers in an array that add up to a target sum (Two Sum).",
            "answer": "Use a hash map to store each number's complement. Iterate the array: check if `target - num` is in the map. If yes, return indices; if not, store the number and its index. Time: O(N), Space: O(N)."
        },
        {
            "type": "Coding",
            "question": "Given a binary tree, find the maximum path sum between any two nodes.",
            "answer": "Use post-order traversal. For each node, calculate the max branch sum of its left and right children. The max path through the current node is `node.val + left_max + right_max`. Update a global maximum, and return the extendable path: `node.val + max(left_max, right_max)`."
        },
        {
            "type": "Coding",
            "question": "Reverse a linked list in groups of given size K.",
            "answer": "Iterate or recurse: reverse the first K nodes using standard pointer manipulation (prev, curr, next). Link the original head (which is now the tail of the group) to the recursive result of the next group."
        },
        {
            "type": "Coding",
            "question": "Find the median of a running stream of integers.",
            "answer": "Use a Max-Heap for the lower half of numbers, and a Min-Heap for the upper half. Balance them so sizes differ by at most 1. The median is either the larger heap's root or the average of both roots."
        },

        # HR (5 questions)
        {
            "type": "HR",
            "question": f"Why do you want to join {context}?",
            "answer": f"Express passion for {context}'s products, culture, and scale of engineering. Talk about how their mission aligns with your goal of solving challenging real-world problems and growing alongside elite engineers."
        },
        {
            "type": "HR",
            "question": "Tell me about your strengths and weaknesses.",
            "answer": "Highlight strengths like fast learning, adaptability, and collaboration. For weakness, name a technical skill you are actively improving, e.g. public speaking or learning cloud tools."
        },
        {
            "type": "HR",
            "question": f"Where do you see yourself in the next 3 years at {context}?",
            "answer": f"I see myself establishing a strong technical foundation at {context}, mastering core system architectures, taking ownership of features, and eventually mentoring junior developers."
        },
        {
            "type": "HR",
            "question": "How do you handle tight project deadlines under pressure?",
            "answer": "I manage pressure by prioritizing tasks, dividing them into milestone checklists, maintaining open communication with my team, and focusing on delivering a functional MVP first."
        },
        {
            "type": "HR",
            "question": "Are you comfortable with relocating or working in hybrid teams?",
            "answer": "Yes, I am fully open to relocation and have experience collaborating in virtual/hybrid environments during college projects."
        },

        # Behavioral (5 questions)
        {
            "type": "Behavioral",
            "question": "Describe a situation where you had a conflict in a team project and how you resolved it.",
            "answer": "Use STAR method: Conflict arose on tech stacks. I organized a meeting, heard everyone's viewpoints, proposed a hybrid setup or balanced roles, and completed the project on time with high grades."
        },
        {
            "type": "Behavioral",
            "question": "Describe a time when you took ownership of a task outside your regular responsibilities.",
            "answer": "During a hackathon, I noticed database connection drops. I researched pool management, refactored connection setups, and resolved the bottleneck, improving overall API response speeds."
        },
        {
            "type": "Behavioral",
            "question": "Tell me about a time you failed to meet a milestone and what you learned.",
            "answer": "I underestimated a project integration phase. We missed the initial review date. I learned to build buffer times into project plans, communicate delays early, and follow up with structured code testing."
        },
        {
            "type": "Behavioral",
            "question": "How do you handle feedback or criticism from senior engineers?",
            "answer": "I view constructive criticism as an opportunity to learn. I listen, ask clarifying questions to understand best practices, and implement the feedback in my code codebases."
        },
        {
            "type": "Behavioral",
            "question": "Describe a time you had to learn a new framework or technology in a short timeframe.",
            "answer": "I needed to deploy a backend service using Docker. I read containerization docs, completed tutorials, set up local containers, and successfully automated the team's build configurations within 4 days."
        }
    ]
    
    # Add id property dynamically to ensure they render correctly
    for idx, q in enumerate(templates):
        q["id"] = idx + 1
        
    return templates


def generate_chatbot_response(student_profile, prediction, resume, message):
    """
    Generates a personalized, contextual reply from the AI Career Mentor.
    """
    prob_str = f"{prediction.probability * 100:.1f}%" if prediction else "No prediction run yet"
    placed_str = "Placed" if (prediction and prediction.is_placed == 1) else "Not Placed" if prediction else "N/A"
    resume_score = f"{resume.score}/100" if resume else "No resume analyzed yet"
    
    prompt = f"""
    You are the AI Placement Mentor for a student placement prediction app.
    Here is the student's profile:
    - Name: {student_profile.get('name', 'N/A')}
    - CGPA: {student_profile.get('cgpa', 'N/A')}
    - Skills: {', '.join(student_profile.get('skills', []))}
    - Latest Placement Probability: {prob_str} ({placed_str})
    - Latest Resume ATS Score: {resume_score}
    
    The student asks: "{message}"
    
    CRITICAL RULE: Evaluate if the user's message is related to student placements, career preparation, job interviews, resumes, technical/coding skills, or academic courses.
    If the question is NOT related to these topics, you MUST reply exactly: "I can only help you with questions related to placements, career preparation, resume optimization, and course recommendations." Do not explain or add anything else.
    
    Otherwise, provide a supportive, career-focused response that references their specific profile details, metrics, and progress. Keep the answer concise, actionable, and encouraging.
    """
    
    if GEMINI_API_KEY:
        try:
            model = genai.GenerativeModel('gemini-1.5-flash')
            response = model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"Gemini Chatbot API Error: {e}")
            
    return None
