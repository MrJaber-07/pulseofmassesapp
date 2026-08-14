from fastapi import FastAPI, UploadFile, File, HTTPException
import cv2
import numpy as np
import pytesseract
import fitz  # This is the PyMuPDF library we are using instead of Poppler!
import re
import uvicorn
from pydantic import BaseModel
from typing import List, Optional

# =====================================================================
# Ensure this Tesseract path matches your machine!
# =====================================================================
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
app = FastAPI()

class VoterRecord(BaseModel):
    serial_no: int
    epic_no: Optional[str] = None
    name: Optional[str] = None
    relative_name: Optional[str] = None
    relative_type: Optional[str] = None
    house_no: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None

@app.get("/")
async def root():
    return {"message": "Voter OCR Service is active. Visit /docs to test extraction."}

@app.post("/extract-voter-roll", response_model=List[VoterRecord])
async def extract_voter_roll(file: UploadFile = File(...)):
    try:
        pdf_bytes = await file.read()
        
        # 1. Open PDF directly from memory using PyMuPDF (No Poppler required!)
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
            
        if len(doc) < 3:
            raise HTTPException(status_code=400, detail="PDF has fewer than 3 pages; cannot find voter data.")

        extracted_records = []
        current_serial_no = 1 
        
        # Process data pages (Skip summary & map pages at index 0 and 1)
        for page_num in range(2, len(doc)):
            page = doc[page_num]
            
            # 2. Render page to image at 300 DPI
            pix = page.get_pixmap(dpi=300)
            
            # Convert PyMuPDF Pixmap to OpenCV format (numpy array)
            img = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width, pix.n)
            
            # Convert colorspace (PyMuPDF outputs RGB/RGBA, OpenCV needs BGR)
            if pix.n == 4:
                img = cv2.cvtColor(img, cv2.COLOR_RGBA2BGR)
            else:
                img = cv2.cvtColor(img, cv2.COLOR_RGB2BGR)
                
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            
            # 3. Grid border detection
            _, thresh = cv2.threshold(gray, 200, 255, cv2.THRESH_BINARY_INV)
            kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5))
            dilated = cv2.dilate(thresh, kernel, iterations=1)
            
            contours, _ = cv2.findContours(dilated, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
            
            card_rects = []
            for c in contours:
                x, y, w, h = cv2.boundingRect(c)
                if 500 < w < 1200 and 200 < h < 600: 
                    pad = 10 
                    card_rects.append((max(0, x), max(0, y - pad), w, h + pad))
                    
            # Sort cards Top-to-Bottom, then Left-to-Right
            card_rects.sort(key=lambda b: (b[1] // 100, b[0]))
            
            # 4. OCR Each isolated card
            for (x, y, w, h) in card_rects:
                card_roi = gray[y:y+h, x:x+w]
                text = pytesseract.image_to_string(card_roi, config=r'--oem 3 --psm 11')
                
                record = parse_voter_text(text)
                record.serial_no = current_serial_no
                extracted_records.append(record)
                current_serial_no += 1
                
        return extracted_records

    except Exception as e:
        print(f"Error during extraction: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

def parse_voter_text(text: str) -> VoterRecord:
    record = VoterRecord(serial_no=0)
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    full_text = " ".join(lines)
    
    epic_match = re.search(r'([A-Z]{3}[0-9]{7})', full_text)
    if epic_match: record.epic_no = epic_match.group(1)
        
    name_match = re.search(r'Name\s*[:;]\s*([A-Za-z\s]+)', full_text, re.IGNORECASE)
    if name_match: record.name = name_match.group(1).strip()
        
    rel_match = re.search(r'(Father\'s|Husband\'s)\s*Name\s*[:;]\s*([A-Za-z\s]+)', full_text, re.IGNORECASE)
    if rel_match:
        record.relative_type = rel_match.group(1).split("'")[0].strip()
        record.relative_name = rel_match.group(2).strip()
        
    house_match = re.search(r'House Number\s*[:;]\s*([A-Za-z0-9/\-]+)', full_text, re.IGNORECASE)
    if house_match: record.house_no = house_match.group(1).strip()
        
    age_match = re.search(r'Age\s*[:;]\s*(\d+)', full_text, re.IGNORECASE)
    if age_match: record.age = int(age_match.group(1))
        
# Extract Gender (Resilient against OCR typos like 'Femaie' or 'Maie')
    gender_match = re.search(r'Gender\s*[:;]\s*([a-zA-Z]+)', full_text, re.IGNORECASE)
    if gender_match: 
        raw_gender = gender_match.group(1).strip().upper()
        if raw_gender.startswith('F'):
            record.gender = "Female"
        elif raw_gender.startswith('M'):
            record.gender = "Male"
        elif raw_gender.startswith('T'):
            record.gender = "Third Gender"
        
    return record

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8001)