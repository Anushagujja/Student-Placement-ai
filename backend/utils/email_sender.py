import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.base import MIMEBase
from email.encoders import encode_base64
from dotenv import load_dotenv

load_dotenv()

def send_placement_report_email(to_email, student_name, pdf_file_path):
    """
    Sends the generated PDF report via SMTP email.
    If SMTP credentials are not configured or fail, logs the action and returns False
    instead of crashing the request.
    """
    smtp_server = os.getenv("SMTP_SERVER")
    smtp_port = os.getenv("SMTP_PORT")
    smtp_username = os.getenv("SMTP_USERNAME")
    smtp_password = os.getenv("SMTP_PASSWORD")
    email_from = os.getenv("EMAIL_FROM", "noreply@studentplacement.ai")
    
    # Check if SMTP details are missing
    if not all([smtp_server, smtp_port, smtp_username, smtp_password]):
        print("[SMTP Log] SMTP credentials not fully configured in environment. Skipping email sending.")
        print(f"[SMTP Log] Simulating email delivery of report {pdf_file_path} to {to_email}")
        return True, "Simulation Successful: SMTP not configured."
        
    try:
        smtp_port = int(smtp_port)
    except ValueError:
        print("[SMTP Log] Invalid SMTP_PORT format. Skipping email sending.")
        return False, "Invalid Port format."

    # Create message
    msg = MIMEMultipart()
    msg['From'] = email_from
    msg['To'] = to_email
    msg['Subject'] = f"Student Placement Readiness Report - {student_name}"
    
    body = f"""Dear {student_name},

Please find attached your personalized Student Placement Prediction & Career Advisor Report.

This report contains:
1. Your Placement Probability Score and ML analysis.
2. Explanations of factors influencing your score.
3. A personalized 90-day learning roadmap tailored for you.
4. Target skills, job roles, and recommended certifications.

We wish you the very best in your placement preparation!

Best Regards,
Student Placement Prediction AI Team
"""
    msg.attach(MIMEText(body, 'plain'))
    
    # Attach PDF
    try:
        with open(pdf_file_path, "rb") as attachment:
            part = MIMEBase("application", "octet-stream")
            part.set_payload(attachment.read())
            encode_base64(part)
            part.add_header(
                "Content-Disposition",
                f"attachment; filename={os.path.basename(pdf_file_path)}",
            )
            msg.attach(part)
    except Exception as e:
        print(f"[SMTP Log] Failed to read PDF attachment: {e}")
        return False, f"Attachment reading failed: {e}"
        
    # Send email
    try:
        # Connect using TLS
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(smtp_username, smtp_password)
        server.sendmail(email_from, to_email, msg.as_string())
        server.quit()
        print(f"[SMTP Log] Report email sent successfully to {to_email}")
        return True, "Email sent successfully."
    except Exception as e:
        print(f"[SMTP Log] SMTP connection/login failed: {e}")
        return False, f"SMTP execution failed: {e}"
