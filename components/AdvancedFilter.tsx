import React, { useState } from 'react';

type DateFilter = 'all' | '7d' | '30d';
type SortOrder = 'latest' | 'oldest';
type JurisdictionFilter = 'all' | 'center' | 'state';

interface AdvancedFilterProps {
    dateFilter: DateFilter;
    setDateFilter: (filter: DateFilter) => void;
    sortOrder: SortOrder;
    setSortOrder: (order: SortOrder) => void;
    jurisdictionFilter: JurisdictionFilter;
    setJurisdictionFilter: (filter: JurisdictionFilter) => void;
    stateFilter: string;
    setStateFilter: (filter: string) => void;
}

const indianStates = [
    "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", 
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka",
    "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", 
    "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", 
    "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

const AdvancedFilter: React.FC<AdvancedFilterProps> = (props) => {
    const { 
        dateFilter, setDateFilter, 
        sortOrder, setSortOrder,
        jurisdictionFilter, setJurisdictionFilter,
        stateFilter, setStateFilter
    } = props;

    const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

    const dateFilterOptions: { key: DateFilter, label: string }[] = [
        { key: 'all', label: 'All Time' },
        { key: '7d', label: 'Last 7 Days' },
        { key: '30d', label: 'Last 30 Days' },
    ];

    const jurisdictionOptions: { key: JurisdictionFilter, label: string }[] = [
        { key: 'all', label: 'All' },
        { key: 'center', label: 'Central' },
        { key: 'state', label: 'State' },
    ];
    
    const FilterContent: React.FC<{ isMobile?: boolean }> = ({ isMobile = false }) => (
        <>
            {/* Jurisdiction Filter */}
            <div className="p-2 bg-slate-100 dark:bg-slate-900 rounded-xl space-y-2">
                <label className="text-sm font-semibold text-slate-500 dark:text-slate-400 px-2">Jurisdiction</label>
                <div className={`grid ${isMobile ? 'grid-cols-3' : 'grid-cols-3'} gap-1 bg-slate-200 dark:bg-slate-800 p-1 rounded-lg`}>
                    {jurisdictionOptions.map(opt => (
                        <button
                            key={opt.key}
                            type="button"
                            onClick={() => {
                                setJurisdictionFilter(opt.key);
                                if (opt.key !== 'state') setStateFilter('all');
                            }}
                            className={`px-2 py-1.5 text-sm font-semibold rounded-md transition-colors text-center ${jurisdictionFilter === opt.key ? 'bg-white dark:bg-slate-700 text-cyan-600 dark:text-cyan-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-slate-700/50'}`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* State & Sort Filters */}
            <div className="p-2 bg-slate-100 dark:bg-slate-900 rounded-xl space-y-2">
                <label className="text-sm font-semibold text-slate-500 dark:text-slate-400 px-2">State &amp; Sorting</label>
                 <div className={`grid ${isMobile ? 'grid-cols-1 gap-3' : 'sm:grid-cols-2 gap-4'}`}>
                    <select
                        id="state-filter"
                        value={stateFilter}
                        onChange={(e) => setStateFilter(e.target.value)}
                        disabled={jurisdictionFilter !== 'state'}
                        className="w-full p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition disabled:opacity-50"
                    >
                        <option value="all">All States</option>
                        {indianStates.map(state => <option key={state} value={state}>{state}</option>)}
                    </select>
                     <select
                        id="sort-order"
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                        className="w-full p-2.5 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition"
                    >
                        <option value="latest">Latest First</option>
                        <option value="oldest">Oldest First</option>
                    </select>
                </div>
            </div>
            
            {/* Date Filter */}
             <div className="p-2 bg-slate-100 dark:bg-slate-900 rounded-xl space-y-2">
                 <label className="text-sm font-semibold text-slate-500 dark:text-slate-400 px-2">Date Range</label>
                <div className="grid grid-cols-3 gap-1 bg-slate-200 dark:bg-slate-800 p-1 rounded-lg">
                    {dateFilterOptions.map(opt => (
                        <button
                            key={opt.key}
                            type="button"
                            onClick={() => setDateFilter(opt.key)}
                            className={`px-2 py-1.5 text-sm font-semibold rounded-md transition-colors text-center ${dateFilter === opt.key ? 'bg-white dark:bg-slate-700 text-cyan-600 dark:text-cyan-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-slate-700/50'}`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>
        </>
    );

    return (
        <>
            {/* Desktop Filter */}
            <div className="hidden md:block bg-white/60 dark:bg-slate-800/60 backdrop-blur-lg p-4 rounded-2xl shadow-md border border-slate-200/50 dark:border-slate-700/50 animate-fade-in space-y-4">
                 <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2 flex-grow">
                        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 flex-shrink-0">Jurisdiction:</span>
                        <div className="flex items-center bg-slate-200 dark:bg-slate-900 p-1 rounded-lg flex-grow">
                             {jurisdictionOptions.map(opt => (
                                <button key={opt.key} type="button" onClick={() => { setJurisdictionFilter(opt.key); if (opt.key !== 'state') setStateFilter('all'); }}
                                    className={`flex-1 px-3 py-1 text-sm font-semibold rounded-md transition-colors text-center ${jurisdictionFilter === opt.key ? 'bg-white dark:bg-slate-700 text-cyan-600 dark:text-cyan-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-slate-700/50'}`}
                                >{opt.label}</button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-4 flex-grow sm:flex-grow-0">
                         <select
                            id="state-filter-desktop"
                            value={stateFilter}
                            onChange={(e) => setStateFilter(e.target.value)}
                            disabled={jurisdictionFilter !== 'state'}
                            className={`w-full sm:w-48 p-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition-all duration-300 ${jurisdictionFilter === 'state' ? 'opacity-100' : 'opacity-0 pointer-events-none w-0 p-0'}`}
                         >
                            <option value="all">All States</option>
                            {indianStates.map(state => <option key={state} value={state}>{state}</option>)}
                        </select>
                        <div className="flex items-center gap-2">
                            <label htmlFor="sort-order-desktop" className="text-sm font-semibold text-slate-500 dark:text-slate-400 flex-shrink-0">Sort:</label>
                            <select
                                id="sort-order-desktop"
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                                className="w-full sm:w-auto p-2 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-400 focus:border-cyan-400 transition"
                            >
                                <option value="latest">Latest</option>
                                <option value="oldest">Oldest</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-900 p-1 rounded-full">
                    {dateFilterOptions.map(opt => (
                        <button key={opt.key} type="button" onClick={() => setDateFilter(opt.key)} className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-colors flex-1 text-center ${dateFilter === opt.key ? 'bg-white dark:bg-slate-700 text-cyan-600 dark:text-cyan-400 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'}`}
                        >{opt.label}</button>
                    ))}
                </div>
            </div>

            {/* Mobile Filter Button */}
            <div className="md:hidden animate-fade-in">
                <button onClick={() => setIsMobileFilterOpen(true)} className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-xl shadow-md font-semibold text-slate-700 dark:text-slate-200">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M5 4a1 1 0 00-2 0v7.268a2 2 0 000 3.464V16a1 1 0 102 0v-1.268a2 2 0 000-3.464V4zM11 4a1 1 0 10-2 0v1.268a2 2 0 000 3.464V16a1 1 0 102 0V8.732a2 2 0 000-3.464V4zM16 3a1 1 0 011 1v7.268a2 2 0 010 3.464V16a1 1 0 11-2 0v-1.268a2 2 0 010-3.464V4a1 1 0 011-1z" /></svg>
                    Filters
                </button>
            </div>

            {/* Mobile Filter Panel */}
            <div className={`fixed inset-0 z-50 transition-opacity duration-300 md:hidden ${isMobileFilterOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="absolute inset-0 bg-black/60" onClick={() => setIsMobileFilterOpen(false)}></div>
                <div className={`absolute bottom-0 left-0 right-0 bg-slate-50 dark:bg-slate-800 rounded-t-2xl shadow-2xl p-4 transform transition-transform duration-300 ease-in-out ${isMobileFilterOpen ? 'translate-y-0' : 'translate-y-full'}`}>
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">Filters</h3>
                        <button onClick={() => setIsMobileFilterOpen(false)} className="p-2 -mr-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                    </div>
                    <div className="space-y-4">
                        <FilterContent isMobile={true} />
                    </div>
                    <button onClick={() => setIsMobileFilterOpen(false)} className="mt-6 w-full py-3 bg-cyan-500 text-white font-bold rounded-xl shadow-md hover:bg-cyan-600 transition-colors">
                        Apply Filters
                    </button>
                </div>
            </div>
        </>
    );
};

export default AdvancedFilter;