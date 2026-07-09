import React, { useRef } from 'react';
import './UploadForm.css';

const UploadForm = ({
                        onUpload,
                        allColumns,
                        selectedColumns,
                        setSelectedColumns,
                        selectedFile,
                        setSelectedFile,
                        isUploading,
                        onCancel
                    }) => {
    const fileInputRef = useRef(null);

    const handleFileClick = () => {
        fileInputRef.current.click();
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
        }
    };

    const toggleColumn = (columnId) => {
        setSelectedColumns(prev => {
            if (prev.includes(columnId)) {
                return prev.filter(id => id !== columnId);
            } else {
                return [...prev, columnId];
            }
        });
    };

    const selectAll = () => {
        setSelectedColumns(allColumns.map(col => col.id));
    };

    const deselectAll = () => {
        setSelectedColumns([]);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onUpload(selectedFile, selectedColumns);
    };

    return (
        <div className="upload-form">
            <button className="back-button" onClick={onCancel} type="button">
                ← Назад
            </button>

            <form onSubmit={handleSubmit}>
                <div className="file-upload-area">
                    <div className="file-link" onClick={handleFileClick}>
                        {selectedFile ? (
                            <span className="file-name">{selectedFile.name}</span>
                        ) : (
                            <span className="file-placeholder">Добавить файл</span>
                        )}
                    </div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept=".xlsx,.xls"
                        style={{ display: 'none' }}
                    />
                    {selectedFile && (
                        <span className="file-size">
              ({(selectedFile.size / 1024).toFixed(2)} KB)
            </span>
                    )}
                </div>

                <div className="columns-section">
                    <div className="columns-header">
                        <span className="columns-title">Выберите колонки</span>
                        <div className="columns-actions">
                            <button type="button" onClick={selectAll} className="btn-action">Все</button>
                            <button type="button" onClick={deselectAll} className="btn-action">Снять</button>
                        </div>
                    </div>
                    <div className="columns-grid">
                        {allColumns.map((column) => (
                            <div
                                key={column.id}
                                className={`column-chip ${selectedColumns.includes(column.id) ? 'selected' : ''}`}
                                onClick={() => toggleColumn(column.id)}
                            >
                <span className="column-check">
                  {selectedColumns.includes(column.id) && '✓'}
                </span>
                                <span className="column-label">{column.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="form-actions">
                    <button
                        type="submit"
                        className="btn-submit"
                        disabled={!selectedFile || isUploading}
                    >
                        {isUploading ? 'Запускается...' : 'Запустить'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default UploadForm;