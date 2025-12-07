# Resume Parsing Feature

## Overview
The resume parsing feature allows job seekers to upload their resume (PDF or Word document) and automatically extract information to fill their profile.

## Features

### ✅ What It Does
- **Upload Resume**: Supports PDF, DOC, and DOCX formats (max 5MB)
- **Parse Resume**: Extracts structured data from resume
- **Auto-Fill Profile**: Automatically populates profile fields with extracted data
- **Smart Extraction**: Identifies:
  - Name
  - Email
  - Phone number
  - Location
  - Skills
  - Work experience
  - Education
  - Bio/Summary

### 📁 Files Created/Modified

#### Backend
- `server/utils/resumeParser.js` - Resume parsing utility class
- `server/routes/resume.js` - API endpoints for resume operations
- `server/index.js` - Added resume route and static file serving
- `server/package.json` - Added dependencies: `pdf-parse`, `mammoth`

#### Frontend
- `client/src/services/api.js` - Added `resumeAPI` functions
- `client/src/pages/jobseeker/JobSeekerProfile.js` - Integrated parsing UI

## API Endpoints

### POST `/api/resume/:id/parse`
Upload and parse resume file.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: `resume` (file)

**Response:**
```json
{
  "success": true,
  "message": "Resume parsed successfully",
  "data": {
    "fullName": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "location": "New York, NY",
    "skills": ["JavaScript", "React", "Node.js"],
    "experience": [
      {
        "title": "Software Engineer",
        "company": "Tech Corp",
        "period": "2020-2023",
        "description": "Developed web applications..."
      }
    ],
    "education": [
      {
        "degree": "Bachelor of Science",
        "institution": "University Name",
        "year": "2020"
      }
    ],
    "bio": "Experienced software developer..."
  },
  "resumeUrl": "/uploads/resumes/userId_timestamp_filename.pdf",
  "fileName": "resume.pdf"
}
```

### POST `/api/resume/:id/upload`
Upload resume without parsing (simple upload).

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: `resume` (file)

**Response:**
```json
{
  "success": true,
  "message": "Resume uploaded successfully",
  "resumeUrl": "/uploads/resumes/userId_timestamp_filename.pdf",
  "fileName": "resume.pdf"
}
```

### GET `/api/resume/:id`
Get user's resume URL.

**Response:**
```json
{
  "resumeUrl": "/uploads/resumes/userId_timestamp_filename.pdf"
}
```

### DELETE `/api/resume/:id`
Delete user's resume.

**Response:**
```json
{
  "success": true,
  "message": "Resume deleted successfully"
}
```

## How It Works

### 1. Resume Parsing Algorithm

The parser uses pattern matching and keyword detection to extract information:

- **Name**: Looks for "Name:" label or uses first substantial line
- **Email**: Regex pattern matching
- **Phone**: Multiple phone number format patterns
- **Location**: Looks for address/location keywords or city, state patterns
- **Skills**: 
  - Searches for "Skills:" section
  - Matches against common skill keywords
  - Extracts from comma/pipe-separated lists
- **Experience**: 
  - Identifies "Experience" section
  - Extracts job titles, companies, dates
  - Groups related information
- **Education**: 
  - Finds "Education" section
  - Extracts degrees, institutions, years
- **Bio**: 
  - Extracts from "Summary" or "Objective" sections
  - Uses first few substantial lines if no summary found

### 2. File Processing

- **PDF**: Uses `pdf-parse` library to extract text
- **Word Documents**: Uses `mammoth` library to extract text
- Files are stored in `server/uploads/resumes/` directory

### 3. Frontend Integration

- User uploads file via file input
- Click "Parse Resume & Auto-Fill Profile" button
- API parses resume and returns structured data
- Frontend automatically fills form fields
- User can review and edit before saving

## Usage

### For Users

1. Go to Profile page
2. Click "Resume" tab
3. Upload resume file (PDF or Word)
4. Click "Parse Resume & Auto-Fill Profile"
5. Review extracted information
6. Edit if needed
7. Click "Save Changes"

### For Developers

```javascript
// Parse resume
const result = await resumeAPI.parseResume(userId, file);
const { data, resumeUrl } = result;

// Use extracted data
setFormData({
  fullName: data.fullName,
  email: data.email,
  skills: data.skills,
  // ... etc
});
```

## Configuration

### File Upload Limits
- Max file size: 5MB (configured in `server/routes/resume.js`)
- Allowed types: PDF, DOC, DOCX

### Storage
- Local storage: `server/uploads/resumes/`
- For production, consider using cloud storage (AWS S3, Google Cloud Storage, etc.)

## Dependencies

### Backend
- `pdf-parse`: ^1.1.1 - PDF text extraction
- `mammoth`: ^1.6.0 - Word document text extraction
- `multer`: ^1.4.5 - File upload handling

### Frontend
- No additional dependencies required

## Future Enhancements

- [ ] Support for more file formats (TXT, RTF)
- [ ] Better parsing accuracy with ML models
- [ ] Cloud storage integration (S3, GCS)
- [ ] Resume template suggestions
- [ ] Export parsed data to different formats
- [ ] Resume comparison/analysis
- [ ] ATS (Applicant Tracking System) optimization suggestions

## Troubleshooting

### File Upload Fails
- Check file size (must be < 5MB)
- Verify file format (PDF, DOC, DOCX only)
- Check server uploads directory permissions

### Parsing Returns Empty Data
- Resume format might not be standard
- Try a different resume format
- Check if resume has text (not just images)

### Auto-Fill Doesn't Work
- Check browser console for errors
- Verify API response contains data
- Ensure user is logged in

## Notes

- Parsing accuracy depends on resume format and structure
- Users should always review and edit auto-filled data
- The parser uses heuristics and pattern matching - not 100% accurate
- For production, consider using professional resume parsing APIs for better accuracy

