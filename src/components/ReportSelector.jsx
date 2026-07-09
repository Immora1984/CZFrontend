import React from 'react';
import './ReportSelector.css';

// Иконки для отчётов (можно заменить на emoji или SVG)
const reportIcons = {
    CIS_INFO: '📊',
};

const reportLabels = {
    CIS_INFO: 'CIS Info',
};

const ReportSelector = ({ onSelect, availableReports }) => {
    return (
        <div className="report-selector">
            <h2 className="report-selector-title">Выберите тип отчёта</h2>
            <div className="report-grid">
                {availableReports.map((report) => (
                    <div
                        key={report}
                        className="report-card"
                        onClick={() => onSelect(report)}
                    >
                        <div className="report-icon">{reportIcons[report] || '📄'}</div>
                        <div className="report-name">{reportLabels[report] || report}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ReportSelector;