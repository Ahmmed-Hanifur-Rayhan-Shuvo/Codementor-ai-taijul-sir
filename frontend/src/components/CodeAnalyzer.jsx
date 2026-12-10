import { useState, useEffect } from 'react';
import { analyzeCode, getLanguages, getModels } from '../../api/client';
import { Code2, Loader2, Play, Wand2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const CodeAnalyzer = ({ onAnalysisComplete, initialCode = '', darkMode = true }) => {
  const [code, setCode] = useState(initialCode);
  const [language, setLanguage] = useState('python');
  const [loading, setLoading] = useState(false);
  const [autoFix, setAutoFix] = useState(false);
  const [provider, setProvider] = useState('deepseek');
  
  // ডাইনামিক ড্রপডাউন ডেটা
  const [languages, setLanguages] = useState([]);
  const [models, setModels] = useState([]);

  // API থেকে ভাষা ও মডেল লোড করা
  useEffect(() => {
    const fetchData = async () => {
      try {
        const langData = await getLanguages();
        setLanguages(langData.languages || []);
        
        const modelData = await getModels();
        setModels(modelData.models || ["deepseek/deepseek-v4-flash:free"]);
      } catch (error) {
        console.error("Failed to load dropdown data", error);
      }
    };
    fetchData();
  }, []);

  const sampleCode = {
    python: `import sqlite3\n\ndef get_user_data(user_id):\n    # SQL Injection vulnerability\n    conn = sqlite3.connect('database.db')\n    cursor = conn.cursor()\n    query = f"SELECT * FROM users WHERE id = {user_id}"\n    cursor.execute(query)\n    return cursor.fetchall()\n\n# Hardcoded password\nPASSWORD = "admin123"\n\n# Empty function\ndef unused_function():\n    pass`,
    javascript: `import React, { useState, useEffect } from 'react';\n\nconst Dashboard = () => {\n  const [data, setData] = useState([]);\n  \n  // Missing dependency array\n  useEffect(() => {\n    fetch('/api/data')\n      .then(res => res.json())\n      .then(setData);\n  });\n  \n  // console.log in production\n  console.log('Dashboard rendered');\n  \n  // Hardcoded API key\n  const API_KEY = "sk_test_123456789";\n  \n  return <div>Dashboard</div>;\n};\n\nexport default Dashboard;`,
    typescript: `function calculateAverage(numbers: number[]): number {\n    let total: number = 0;\n    for (let i = 0; i < numbers.length; i++) {\n        total += numbers[i];\n    }\n    return total / numbers.length;\n}\n\nconst nums: number[] = [10, 20, 30, 40];\nconst result: number = calculateAverage(nums);\nconsole.log("Average: " + result);`
  };

  const loadSample = () => {
    setCode(sampleCode[language] || `// ${language} sample not available. Paste your code here.`);
    toast.success(`✨ ${language} sample loaded!`);
  };

  const handleAnalyze = async () => {
    if (!code.trim()) {
      toast.error('Please paste some code to analyze');
      return;
    }

    setLoading(true);
    try {
      const result = await analyzeCode(code, language, autoFix, provider);
      onAnalysisComplete(result);
      
      const count = result.issues?.length || 0;
      if (count === 0) {
        toast.success('✨ Perfect code! No issues found!');
      } else {
        toast.success(`🔍 Found ${count} issue(s)`);
        if (result.fixed_code && autoFix) {
          toast.success('🔧 Auto-fix applied!');
        }
      }
    } catch (error) {
      toast.error('Analysis failed. Please check backend.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`rounded-2xl p-4 sm:p-6 ${darkMode ? 'glass' : 'bg-white border border-gray-200 shadow-xl'}`}
    >
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className={`p-2 rounded-lg ${darkMode ? 'bg-primary/20' : 'bg-primary/10'}`}>
            <Code2 className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
          </div>
          <div>
            <h2 className={`text-xl sm:text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              Code Analyzer
            </h2>
            <p className={`text-xs sm:text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              AI-powered code review with auto-fix
            </p>
          </div>
        </div>
        <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse hidden sm:block" />
      </div>

      {/* Controls (মোবাইলে ১ কলাম, ট্যাবে ২) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <div>
          <label className={`block text-xs sm:text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Language ({languages.length > 0 ? languages.length : '21'})
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className={`w-full px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary text-sm transition ${
              darkMode ? 'bg-dark-800 border border-white/10 text-white' : 'bg-white border border-gray-300 text-gray-800'
            }`}
          >
            {languages.length > 0 ? (
              languages.map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))
            ) : (
              <option value="python">Python</option>
            )}
          </select>
        </div>

        <div>
          <label className={`block text-xs sm:text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            AI Model
          </label>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value)}
            className={`w-full px-3 py-2 rounded-lg focus:ring-2 focus:ring-primary text-sm transition ${
              darkMode ? 'bg-dark-800 border border-white/10 text-white' : 'bg-white border border-gray-300 text-gray-800'
            }`}
          >
            <option value="deepseek">DeepSeek</option>
            <option value="openai">OpenAI</option>
            <option value="claude">Claude</option>
            <option value="gemini">Gemini</option>
          </select>
        </div>
      </div>

      {/* Sample & Autofix */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="autoFix"
            checked={autoFix}
            onChange={(e) => setAutoFix(e.target.checked)}
            className="w-4 h-4 text-primary rounded focus:ring-primary bg-dark-800 border-white/10"
          />
          <label htmlFor="autoFix" className={`text-xs sm:text-sm flex items-center gap-1 sm:gap-2 cursor-pointer ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            <Wand2 className="w-4 h-4 text-purple-400" />
            Auto-fix
          </label>
        </div>
        
        <button
          onClick={loadSample}
          className={`px-3 py-1.5 text-xs sm:text-sm rounded-lg font-medium flex items-center gap-1.5 transition ${
            darkMode ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
          }`}
        >
          <Play className="w-3 h-3 sm:w-4 sm:h-4" /> Sample
        </button>
      </div>

      {/* Editor - মোবাইলে ছোট উচ্চতা */}
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder={`// Paste your ${language} code here...`}
        className={`w-full h-64 sm:h-80 p-3 sm:p-4 rounded-xl font-mono text-xs sm:text-sm focus:ring-2 focus:ring-primary resize-none transition ${
          darkMode ? 'bg-dark-900 border border-white/10 text-gray-200 placeholder-gray-500' : 'bg-gray-50 border border-gray-300 text-gray-800'
        }`}
        spellCheck={false}
      />

      <button
        onClick={handleAnalyze}
        disabled={loading || !code.trim()}
        className="mt-4 w-full px-4 sm:px-6 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-semibold text-sm sm:text-base hover:shadow-lg hover:shadow-primary/25 transition disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? (
          <><Loader2 className="w-5 h-5 animate-spin" /> Analyzing...</>
        ) : (
          <><Code2 className="w-5 h-5" /> {autoFix ? '🚀 Analyze & Fix' : '🔍 Analyze Code'}</>
        )}
      </button>

      <p className={`text-[10px] sm:text-xs mt-3 text-center ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
        {autoFix ? '🔧 Auto-fix will generate corrected code' : '🔍 Static + AI analysis for comprehensive review'}
      </p>
    </motion.div>
  );
};

export default CodeAnalyzer;