// Utility functions for consistent date formatting
// Formats dates to DD/MM/YYYY format as requested in ticket LF-101

export const formatDateToDDMMYYYY = (dateString) => {
    if (!dateString) return '';
    
    return new Date(dateString).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: '2-digit', 
        year: 'numeric'
    });
};

export const formatDateToDDMonthYYYY = (dateString) => {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const day = date.getDate();
    const monthNames = [
        "Januari", "Februari", "Maret", "April", "Mei", "Juni",
        "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    
    return `${day} ${month} ${year}`;
};

export const getCurrentDateFormatted = () => {
    return formatDateToDDMonthYYYY(new Date());
};

export const getCurrentDateDDMMYYYY = () => {
    return formatDateToDDMMYYYY(new Date());
};