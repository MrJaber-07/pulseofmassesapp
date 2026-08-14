import React, { useState } from 'react';

const VoterPDFUpload = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [statusMessage, setStatusMessage] = useState(null);
    const [messageType, setMessageType] = useState('info'); // 'success', 'danger', or 'info'

    // Handle file selection
    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file && file.type !== 'application/pdf') {
            setStatusMessage('Please select a valid PDF file.');
            setMessageType('danger');
            setSelectedFile(null);
            event.target.value = null; // reset input
            return;
        }
        setSelectedFile(file);
        setStatusMessage(null); // clear previous messages
    };

    // Handle form submission
    const handleUpload = async (event) => {
        event.preventDefault();

        if (!selectedFile) {
            setStatusMessage('Please select a file first.');
            setMessageType('danger');
            return;
        }

        setIsUploading(true);
        setStatusMessage(null);

        // Prepare the form data matching the .NET IFormFile parameter
        const formData = new FormData();
        formData.append('file', selectedFile);

        try {
            // Point this to your .NET Web API URL
            const response = await fetch('https://localhost:7076/api/VoterImport/upload-pdf', {
                method: 'POST',
                body: formData,
                // Note: Do NOT set 'Content-Type' header here. 
                // The browser automatically sets it to 'multipart/form-data' with the correct boundary.
            });

            if (response.ok) {
                const data = await response.json();
                setStatusMessage(data.message || 'Voter list successfully extracted and saved to database!');
                setMessageType('success');
                setSelectedFile(null); // Clear the file after success
                document.getElementById('voterPdfInput').value = ''; // Reset file input UI
            } else {
                const errorData = await response.text();
                setStatusMessage(`Upload failed: ${errorData}`);
                setMessageType('danger');
            }
        } catch (error) {
            console.error('Error uploading file:', error);
            setStatusMessage('A network error occurred while uploading the file.');
            setMessageType('danger');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="container mt-5">
            <div className="row justify-content-center">
                <div className="col-md-8 col-lg-6">
                    <div className="card shadow-sm">
                        <div className="card-header bg-primary text-white">
                            <h5 className="mb-0">Import Electoral Roll (PDF)</h5>
                        </div>
                        <div className="card-body">
                            <p className="text-muted mb-4">
                                Upload an official ECI Electoral Roll PDF to extract voter data and save it directly to the database.
                            </p>

                            <form onSubmit={handleUpload}>
                                <div className="mb-3">
                                    <label htmlFor="voterPdfInput" className="form-label fw-bold">Select PDF File</label>
                                    <input 
                                        className="form-control" 
                                        type="file" 
                                        id="voterPdfInput" 
                                        accept="application/pdf"
                                        onChange={handleFileChange}
                                        disabled={isUploading}
                                    />
                                </div>

                                <div className="d-grid">
                                    <button 
                                        type="submit" 
                                        className="btn btn-primary" 
                                        disabled={!selectedFile || isUploading}
                                    >
                                        {isUploading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                Processing OCR... Please wait
                                            </>
                                        ) : (
                                            'Upload and Process'
                                        )}
                                    </button>
                                </div>
                            </form>

                            {/* Status Message Alert */}
                            {statusMessage && (
                                <div className={`alert alert-${messageType} mt-4 mb-1`} role="alert">
                                    {statusMessage}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VoterPDFUpload;