const FloatingMinimalPagination = ({ currentPage, totalPages, onPageChange }) => {
    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 7;

        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            if (currentPage <= 4) {
                for (let i = 1; i <= 5; i++) {
                    pages.push(i);
                }
                pages.push('...');
                pages.push(totalPages - 1);
                pages.push(totalPages);
            } else if (currentPage >= totalPages - 3) {
                pages.push(1);
                pages.push(2);
                pages.push('...');
                for (let i = totalPages - 4; i <= totalPages; i++) {
                    pages.push(i);
                }
            } else {
                pages.push(1);
                pages.push(2);
                pages.push('...');
                for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                    pages.push(i);
                }
                pages.push('...');
                pages.push(totalPages - 1);
                pages.push(totalPages);
            }
        }

        return pages;
    };

    const pageNumbers = getPageNumbers();

    return (
        <div className="flex items-center justify-center" style={{ marginBottom: window.innerWidth < 768 ? '2rem' : '0rem' }}>
            <div className="backdrop-blur-md bg-white/70 dark:bg-black/30 rounded-full px-3 py-2 shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        aria-label="Previous page"
                        className={`rounded-full px-2 py-1 text-sm transition-colors ${currentPage === 1
                            ? "text-gray-400 dark:text-gray-600 cursor-not-allowed"
                            : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                            }`}
                    >
                        ‹
                    </button>
                    {pageNumbers.map((p, index) => {
                        if (p === '...') {
                            return (
                                <span
                                    key={`ellipsis-${index}`}
                                    className="px-2 py-1 text-sm text-gray-500 dark:text-gray-400"
                                >
                                    ...
                                </span>
                            );
                        }
                        const isActive = p === currentPage;
                        return (
                            <button
                                key={p}
                                onClick={() => onPageChange(p)}
                                aria-current={isActive ? "page" : undefined}
                                aria-label={`Go to page ${p}`}
                                className={`rounded-full px-3 py-1 text-sm transition-all hover:scale-[1.03] active:scale-[0.98] ${isActive
                                        ? "bg-black text-white shadow dark:bg-white dark:text-black"
                                        : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200"
                                    }`}
                            >
                                {p}
                            </button>
                        );
                    })}
                    <button
                        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        aria-label="Next page"
                        className={`rounded-full px-2 py-1 text-sm transition-colors ${currentPage === totalPages
                            ? "text-gray-400 dark:text-gray-600 cursor-not-allowed"
                            : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                            }`}
                    >
                        ›
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FloatingMinimalPagination;