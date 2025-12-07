import React from 'react';
import { useParams } from 'react-router-dom';
import './Certificate.css';

const Certificate = () => {
  const { id } = useParams();

  const certificate = {
    id: id,
    courseName: 'Advanced React Patterns',
    studentName: 'John Doe',
    completionDate: 'December 15, 2024',
    certificateId: 'CERT-2024-REACT-001',
    instructor: 'John Smith'
  };

  const handleDownload = () => {
    window.print();
  };

  return (
    <div className="certificate-page">
      <div className="section">
        <div className="container">
          <div className="certificate-container">
            <div className="certificate-actions">
              <button onClick={handleDownload} className="btn btn-primary">
                <i className="fas fa-download"></i> Download Certificate
              </button>
              <button onClick={() => window.print()} className="btn btn-outline">
                <i className="fas fa-print"></i> Print
              </button>
            </div>

            <div className="certificate" id="certificate">
              <div className="certificate-border">
                <div className="certificate-header">
                  <div className="certificate-logo">
                    <i className="fas fa-graduation-cap"></i>
                  </div>
                  <h1 className="certificate-title">Certificate of Completion</h1>
                  <p className="certificate-subtitle">This is to certify that</p>
                </div>

                <div className="certificate-body">
                  <h2 className="certificate-name">{certificate.studentName}</h2>
                  <p className="certificate-description">
                    has successfully completed the course
                  </p>
                  <h3 className="certificate-course">{certificate.courseName}</h3>
                  <p className="certificate-instructor">
                    instructed by <strong>{certificate.instructor}</strong>
                  </p>
                </div>

                <div className="certificate-footer">
                  <div className="certificate-date">
                    <p className="date-label">Date of Completion</p>
                    <p className="date-value">{certificate.completionDate}</p>
                  </div>
                  <div className="certificate-id">
                    <p className="id-label">Certificate ID</p>
                    <p className="id-value">{certificate.certificateId}</p>
                  </div>
                </div>

                <div className="certificate-signatures">
                  <div className="signature">
                    <div className="signature-line"></div>
                    <p className="signature-name">John Smith</p>
                    <p className="signature-title">Course Instructor</p>
                  </div>
                  <div className="signature">
                    <div className="signature-line"></div>
                    <p className="signature-name">HarmoviaJobs</p>
                    <p className="signature-title">Learning Platform</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Certificate;

