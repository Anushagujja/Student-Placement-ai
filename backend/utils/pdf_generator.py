import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

def generate_student_report_pdf(student_data, prediction_data, advisor_data, output_path):
    """
    Generates a premium, clean PDF report using ReportLab.
    """
    doc = SimpleDocTemplate(
        output_path,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )
    
    styles = getSampleStyleSheet()
    
    # Custom styles - avoiding duplicates
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=colors.HexColor('#2563EB'),
        spaceAfter=12
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor('#64748B'),
        spaceAfter=20
    )
    
    h1_style = ParagraphStyle(
        'H1',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=16,
        leading=20,
        textColor=colors.HexColor('#1E293B'),
        spaceBefore=15,
        spaceAfter=8,
        keepWithNext=True
    )
    
    h2_style = ParagraphStyle(
        'H2',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=15,
        textColor=colors.HexColor('#2563EB'),
        spaceBefore=10,
        spaceAfter=6,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'Body',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor('#1E293B'),
        spaceAfter=8
    )

    bold_body_style = ParagraphStyle(
        'BoldBody',
        parent=body_style,
        fontName='Helvetica-Bold'
    )
    
    bullet_style = ParagraphStyle(
        'Bullet',
        parent=body_style,
        leftIndent=15,
        firstLineIndent=-10,
        spaceAfter=4
    )

    story = []
    
    # 1. Header Section
    story.append(Paragraph("Student Placement Prediction AI", title_style))
    story.append(Paragraph("Personalized Career Analytics & Preparation Report", subtitle_style))
    story.append(Spacer(1, 10))
    
    # 2. Student Info Card (Table)
    info_data = [
        [
            Paragraph("<b>Student Name:</b>", body_style), Paragraph(student_data.get('name', 'N/A'), body_style),
            Paragraph("<b>Roll Number:</b>", body_style), Paragraph(student_data.get('roll_number', 'N/A'), body_style)
        ],
        [
            Paragraph("<b>Department:</b>", body_style), Paragraph(student_data.get('department', 'N/A'), body_style),
            Paragraph("<b>Branch:</b>", body_style), Paragraph(student_data.get('branch', 'N/A'), body_style)
        ],
        [
            Paragraph("<b>Current CGPA:</b>", body_style), Paragraph(str(student_data.get('cgpa', 'N/A')), body_style),
            Paragraph("<b>Current Semester:</b>", body_style), Paragraph(str(student_data.get('current_semester', 'N/A')), body_style)
        ]
    ]
    
    info_table = Table(info_data, colWidths=[1.2*inch, 2.3*inch, 1.2*inch, 2.3*inch])
    info_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('PADDING', (0,0), (-1,-1), 8),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor('#E2E8F0')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
    ]))
    story.append(info_table)
    story.append(Spacer(1, 20))
    
    # 3. Placement Prediction Summary
    story.append(Paragraph("Placement Prediction Analysis", h1_style))
    
    prob = prediction_data.get('probability', 0.0)
    is_placed = prediction_data.get('is_placed', 0)
    status_text = "LIKELY TO BE PLACED" if is_placed == 1 else "NOT PLACED YET (NEEDS PREPARATION)"
    status_color = "#22C55E" if is_placed == 1 else "#EF4444"
    
    predict_summary_data = [
        [Paragraph("<b>Placement Probability:</b>", body_style), Paragraph(f"{prob * 100:.1f}%", bold_body_style)],
        [Paragraph("<b>Prediction Outcome:</b>", body_style), Paragraph(f"<font color='{status_color}'><b>{status_text}</b></font>", body_style)]
    ]
    
    predict_table = Table(predict_summary_data, colWidths=[2.2*inch, 4.8*inch])
    predict_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#FFFFFF')),
        ('PADDING', (0,0), (-1,-1), 6),
        ('LINEBELOW', (0,0), (-1,-1), 0.5, colors.HexColor('#F1F5F9')),
    ]))
    story.append(predict_table)
    story.append(Spacer(1, 15))
    
    # 4. Feature Contributions (Key Strengths & Weaknesses)
    story.append(Paragraph("Key Factors Driving the Prediction", h2_style))
    explanation = prediction_data.get('explanation', {})
    
    # Sort factors by impact
    sorted_explanation = sorted(explanation.items(), key=lambda x: abs(x[1]), reverse=True)
    factors_data = []
    
    # Limit to top 6 factors
    for name, weight in sorted_explanation[:6]:
        direction = "Positive Impact (+)" if weight >= 0 else "Negative Impact (-)"
        dir_color = "#22C55E" if weight >= 0 else "#EF4444"
        clean_name = name.replace('_', ' ').title()
        factors_data.append([
            Paragraph(clean_name, body_style),
            Paragraph(f"<font color='{dir_color}'><b>{direction}</b></font>", body_style),
            Paragraph(f"{abs(weight)*100:.1f}% impact factor", body_style)
        ])
        
    factors_table = Table(factors_data, colWidths=[2.2*inch, 2.0*inch, 2.8*inch])
    factors_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#F8FAFC')),
        ('PADDING', (0,0), (-1,-1), 6),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
    ]))
    story.append(factors_table)
    story.append(Spacer(1, 20))
    
    # 5. Career Advisor Recommendations
    story.append(Paragraph("AI Career Advisor Insights", h1_style))
    
    # Missing Skills
    story.append(Paragraph("<b>Missing Skills Identified:</b>", h2_style))
    for skill in advisor_data.get('missing_skills', []):
        story.append(Paragraph(f"• {skill}", bullet_style))
    story.append(Spacer(1, 10))
    
    # Recommended Job Roles & Certifications
    roles_certs_data = [
        [
            Paragraph("<b>Target Job Roles:</b>", body_style),
            Paragraph(", ".join(advisor_data.get('job_roles', [])), body_style)
        ],
        [
            Paragraph("<b>Recommended Certifications:</b>", body_style),
            Paragraph(", ".join(advisor_data.get('recommended_certifications', [])), body_style)
        ]
    ]
    roles_certs_table = Table(roles_certs_data, colWidths=[2.2*inch, 4.8*inch])
    roles_certs_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor('#FFFFFF')),
        ('PADDING', (0,0), (-1,-1), 6),
        ('LINEBELOW', (0,0), (-1,-1), 0.5, colors.HexColor('#F1F5F9')),
    ]))
    story.append(roles_certs_table)
    story.append(Spacer(1, 20))
    
    # Force Page Break for Roadmap
    story.append(PageBreak())
    
    # 6. Actionable Roadmap
    story.append(Paragraph("Personalized 90-Day Action Roadmap", title_style))
    story.append(Spacer(1, 10))
    
    story.append(Paragraph("<b>First 30 Days (Foundation):</b>", h2_style))
    for task in advisor_data.get('roadmap_30', []):
        story.append(Paragraph(f"• {task}", bullet_style))
    story.append(Spacer(1, 10))
    
    story.append(Paragraph("<b>30-60 Days (Core Skill Building):</b>", h2_style))
    for task in advisor_data.get('roadmap_60', []):
        story.append(Paragraph(f"• {task}", bullet_style))
    story.append(Spacer(1, 10))
    
    story.append(Paragraph("<b>60-90 Days (Interview Readiness):</b>", h2_style))
    for task in advisor_data.get('roadmap_90', []):
        story.append(Paragraph(f"• {task}", bullet_style))
        
    # Build Document
    doc.build(story)
