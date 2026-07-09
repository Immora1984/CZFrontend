import React, { useState } from 'react';
import './ReportSelector.css';

const reportIcons = {
    CIS_INFO: '📊',
};

const reportLabels = {
    CIS_INFO: 'CIS Info',
};

const ReportSelector = ({ onSelect, availableReports, progress, onDownload }) => {
    const [hoveredReport, setHoveredReport] = useState(null);

    // Проверяем, есть ли активный прогресс для отчёта (если progress не null и статус не SUCCESS/ERROR? или любой)
    const isActive = progress && (progress.status === 'PROCESS' || progress.status === 'CREATED');

    const handleMouseEnter = (report) => {
        if (isActive && report === 'CIS_INFO') {
            setHoveredReport(report);
        }
    };

    const handleMouseLeave = () => {
        setHoveredReport(null);
    };

    // Функция для отображения деталей прогресса в Popover
    const renderProgressPopup = () => {
        if (!progress) return null;
        const { status, currentBatch, totalBatches, errorDetails, taskId } = progress;
        const total = totalBatches || 1;
        const current = currentBatch || 0;
        const percent = Math.min(Math.round((current / total) * 100), 100);
        const isSuccess = status === 'SUCCESS';
        const isError = status === 'ERROR';
        const isProcessing = status === 'PROCESS' || status === 'CREATED';

        return (
            <div className="progress-popup">
                <div className="popup-status">
                    {isSuccess && '✅ Завершено'}
                    {isError && '❌ Ошибка'}
                    {isProcessing && '⏳ Обработка...'}
                </div>
                {totalBatches > 0 && (
                    <div className="popup-batches">
                        Батч {current} из {total}
                    </div>
                )}
                <div className="popup-bar-track">
                    <div className="popup-bar-fill" style={{ width: `${percent}%` }} />
                </div>
                <div className="popup-percent">{percent}%</div>
                {isError && errorDetails && (
                    <div className="popup-error">{errorDetails}</div>
                )}
                {isSuccess && (
                    <button className="popup-download" onClick={(e) => {
                        e.stopPropagation();
                        onDownload();
                    }}>
                        📥 Скачать
                    </button>
                )}
            </div>
        );
    };

    return (
        <div className="report-selector">
            <h2 className="report-selector-title">Выберите тип отчёта</h2>
            <div className="report-grid">
                {availableReports.map((report) => {
                    const isHovered = hoveredReport === report;
                    const showProgress = isActive && report === 'CIS_INFO';

                    return (
                        <div
                            key={report}
                            className={`report-card ${showProgress ? 'has-progress' : ''}`}
                            onClick={() => onSelect(report)}
                            onMouseEnter={() => handleMouseEnter(report)}
                            onMouseLeave={handleMouseLeave}
                        >
                            <div className="report-icon">{reportIcons[report] || '📄'}</div>
                            <div className="report-name">{reportLabels[report] || report}</div>
                            {showProgress && (
                                <div className="report-progress-indicator">
                                    <span className="spinner-small"></span>
                                    <span className="progress-text">{progress.currentBatch || 0}/{progress.totalBatches || 0}</span>
                                </div>
                            )}
                            {isHovered && showProgress && (
                                <div className="popover-container">
                                    {renderProgressPopup()}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ReportSelector;