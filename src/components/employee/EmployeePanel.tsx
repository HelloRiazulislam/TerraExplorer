import React, { useRef, useState } from 'react';
import { useMapStore } from '../../store/useMapStore';
import * as XLSX from 'xlsx';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Upload, ChevronDown, ChevronUp, Search, MapPin } from 'lucide-react';

export function EmployeePanel() {
  const { employees, setEmployees, selectedEmployee, setSelectedEmployee, setCenter, setZoom } = useMapStore();
  const [isMinimized, setIsMinimized] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = evt.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json<any>(worksheet);

        const parsedEmployees = json.map((row: any, index: number) => ({
          id: `emp_${index}_${Math.random().toString(36).substr(2, 9)}`,
          employeeId: String(row['Employee ID'] || row.ID || row.id || row.Id || 'N/A'),
          name: row['First Name'] || row.Name || row.name || 'Unknown',
          department: row.Department || row.department || 'N/A',
          lat: parseFloat(row.Latitude || row.latitude || row.Lat || row.lat),
          lng: parseFloat(row.Longitude || row.longitude || row.Lng || row.lng || row.Long || row.long)
        })).filter((emp) => !isNaN(emp.lat) && !isNaN(emp.lng));

        setEmployees(parsedEmployees);
        if (isMinimized) setIsMinimized(false);
      } catch (error) {
        console.error("Error parsing Excel file", error);
        alert("Failed to parse the file. Ensure it has ID, Name, Latitude, and Longitude columns.");
      }
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSelectEmployee = (emp: any) => {
    setSelectedEmployee(emp);
    setCenter([emp.lat, emp.lng]);
    setZoom(18); // Zoom in closer when an employee is selected
  };

  const filteredEmployees = employees.filter(emp => {
    const searchLower = (searchQuery || '').toLowerCase();
    const nameStr = String(emp.name || '').toLowerCase();
    const idStr = String(emp.employeeId || '').toLowerCase();
    const deptStr = String(emp.department || '').toLowerCase();
    
    return nameStr.includes(searchLower) || idStr.includes(searchLower) || deptStr.includes(searchLower);
  });

  return (
    <div className="bg-white/90 backdrop-blur-lg border border-slate-200/60 rounded-3xl shadow-2xl pointer-events-auto overflow-hidden mt-4">
      <div 
        className="px-5 py-4 flex justify-between items-center cursor-pointer hover:bg-slate-50/50 transition-colors"
        onClick={() => setIsMinimized(!isMinimized)}
      >
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-slate-500" />
          <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Employee Tracker</h3>
        </div>
        <div className="flex items-center gap-3">
          {employees.length > 0 && (
            <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-0.5 rounded-full">
              {employees.length}
            </span>
          )}
          <button className="text-slate-400 hover:text-slate-600 transition-colors">
            {isMinimized ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {!isMinimized && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-5 pb-5 flex flex-col gap-4">
              <input 
                type="file" 
                accept=".xlsx, .xls, .csv" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 py-2.5 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Upload Excel/CSV
              </button>

              {employees.length > 0 && (
                <>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Search ID or Name..." 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-sm focus:border-blue-400 outline-none transition-all text-slate-800 placeholder-slate-400"
                    />
                  </div>
                  
                  <div className="max-h-60 overflow-y-auto pr-1 space-y-2 custom-scrollbar">
                    {filteredEmployees.map(emp => (
                      <div 
                        key={emp.id}
                        onClick={() => handleSelectEmployee(emp)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                          selectedEmployee?.id === emp.id 
                            ? 'bg-blue-50 border-blue-300 shadow-sm' 
                            : 'bg-white border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-slate-800 truncate">{emp.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-[11px] text-slate-500 font-mono bg-slate-100 px-1.5 py-0.5 rounded-md">ID: {emp.employeeId}</p>
                            <p className="text-[11px] text-slate-500 truncate">{emp.department}</p>
                          </div>
                        </div>
                        <MapPin className={`w-4 h-4 shrink-0 ${selectedEmployee?.id === emp.id ? 'text-blue-600' : 'text-slate-400'}`} />
                      </div>
                    ))}
                    {filteredEmployees.length === 0 && (
                      <p className="text-center text-xs text-slate-500 py-4">No employees found.</p>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
