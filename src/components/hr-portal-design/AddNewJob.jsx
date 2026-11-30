import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import DOMPurify from 'dompurify';
import { apiUrl } from '../../services/apiConfig';

const editorStyles = `
  .ProseMirror p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    float: left;
    color: #6B7280;
    pointer-events: none;
    height: 0;
  }
  .ProseMirror {
    outline: none;
  }
  .ProseMirror ul {
    list-style-type: disc;
    padding-left: 1.5rem;
    margin-top: 0.5rem;
    margin-bottom: 0.5rem;
  }
  .ProseMirror ol {
    list-style-type: decimal;
    padding-left: 1.5rem;
    margin-top: 0.5rem;
    margin-bottom: 0.5rem;
  }
  .ProseMirror a {
    color: #4E4FEB;
    text-decoration: underline;
    cursor: pointer;
  }
  .ProseMirror img {
    max-width: 100%;
    height: auto;
    border-radius: 0.5rem;
    margin: 1rem 0;
  }
  .ProseMirror img.ProseMirror-selectednode {
    outline: 2px solid #4E4FEB;
  }
`;const CheckboxListWithAdd = ({ title, addLabel, initialItems, storageKey }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : initialItems;
    } catch (e) {
      return initialItems;
    }
  });
  const [isAdding, setIsAdding] = useState(false);
  const [newValue, setNewValue] = useState('');
  const [autoCheckItem, setAutoCheckItem] = useState(null);

  const handleAdd = () => {
    const val = newValue.trim();
    if (val && !items.includes(val)) {
      const newItems = [...items, val];
      setItems(newItems);
      try {
        localStorage.setItem(storageKey, JSON.stringify(newItems));
      } catch (e) {
        console.error("Failed to save to localStorage", e);
      }
      setAutoCheckItem(val);
      setNewValue('');
      setIsAdding(false);
    }
  };

  return (
    <div className="bg-[#151B2B] border border-[#262F45] rounded-2xl p-6 shadow-sm">
      <h2 className="text-lg font-semibold m-0 mb-5 text-[#F3F4F6]">{title}</h2>
      <div className="flex flex-col gap-3.5">
        {items.map(item => (
          <label key={item} className="flex items-center gap-3 cursor-pointer">
            <input 
              type="checkbox" 
              defaultChecked={item === autoCheckItem} 
              className="appearance-none w-[18px] h-[18px] border border-[#262F45] rounded-[4px] bg-[#0f1523] cursor-pointer relative transition-all duration-200 checked:bg-[#4E4FEB] checked:border-[#4E4FEB] checked:after:content-[''] checked:after:absolute checked:after:top-[2px] checked:after:left-[6px] checked:after:w-[4px] checked:after:h-[8px] checked:after:border-solid checked:after:border-white checked:after:border-0 checked:after:border-r-[2px] checked:after:border-b-[2px] checked:after:rotate-45" 
            />
            <span className="text-[0.95rem] text-[#F3F4F6] font-normal">{item}</span>
          </label>
        ))}
      </div>
      
      {isAdding ? (
        <div className="mt-4 flex gap-2">
          <input 
            type="text" 
            value={newValue} 
            onChange={e => setNewValue(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            placeholder={`New ${addLabel}`} 
            className="flex-1 bg-[#0f1523] border border-[#262F45] text-[#F3F4F6] py-1.5 px-3 rounded text-[0.9rem] outline-none focus:border-[#4E4FEB]" 
            autoFocus
          />
          <button 
            onClick={handleAdd}
            className="bg-[#4E4FEB] text-white border-none w-8 rounded flex items-center justify-center cursor-pointer hover:bg-[#3c3bd9] transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </button>
          <button 
            onClick={() => { setIsAdding(false); setNewValue(''); }}
            className="bg-transparent text-[#9CA3AF] border-none w-8 flex items-center justify-center cursor-pointer hover:text-white transition-colors p-0"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      ) : (
        <button 
          onClick={() => setIsAdding(true)}
          className="mt-4 bg-transparent border-none text-[#4E4FEB] text-sm font-medium flex items-center gap-1 cursor-pointer hover:text-[#5f60ff] transition-colors p-0"
        >
          <span>+</span> Add {addLabel}
        </button>
      )}
    </div>
  );
};

const JobPreviewModal = ({ jobData, onClose }) => {
  if (!jobData) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-[#0B0F1A] border border-[#262F45] rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl relative flex flex-col">
        {/* Header */}
        <div className="sticky top-0 bg-[#0B0F1A]/90 backdrop-blur-md border-b border-[#262F45] p-6 flex justify-between items-start z-10">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{jobData.job_title || 'Untitled Job'}</h1>
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="bg-[#4E4FEB]/20 text-[#4E4FEB] px-3 py-1 rounded-full font-medium">{jobData.job_category || 'No category'}</span>
              <span className="bg-gray-800 text-gray-300 px-3 py-1 rounded-full">{jobData.job_location || 'No location'}</span>
              <span className="bg-gray-800 text-gray-300 px-3 py-1 rounded-full">{jobData.job_work_type || 'No job type'}</span>
            </div>
          </div>
          <button onClick={onClose} className="bg-gray-800 hover:bg-gray-700 text-white rounded-full p-2 transition-colors cursor-pointer border-none">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-8 flex flex-col gap-8 text-[#F3F4F6]">
          {/* Quick Info Bar */}
          <div className="flex flex-wrap gap-6 bg-[#151B2B] p-6 rounded-2xl border border-[#262F45]">
            <div className="flex flex-col">
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Salary Range</span>
              <span className="font-medium text-lg">{(jobData.min_salary || jobData.max_salary) ? `$${jobData.min_salary || '0'} - $${jobData.max_salary || 'Any'}` : 'Not specified'}</span>
            </div>
            <div className="w-px bg-[#262F45]"></div>
            <div className="flex flex-col">
              <span className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-1">Application Deadline</span>
              <span className="font-medium text-lg">{jobData.deadline || 'No deadline set'}</span>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 border-b border-[#262F45] pb-2">Job Summary</h2>
            <div 
              className="text-gray-300 leading-relaxed whitespace-pre-wrap [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-2 [&_p]:mb-4 [&_strong]:text-white [&_a]:text-[#4E4FEB] [&_a]:underline [&_img]:max-w-full [&_img]:rounded-lg [&_img]:my-4"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(jobData.excerpt || 'No job summary provided.') }}
            />
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 border-b border-[#262F45] pb-2">Full Description</h2>
            <div 
              className="text-gray-300 leading-relaxed whitespace-pre-wrap [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-2 [&_p]:mb-4 [&_strong]:text-white [&_a]:text-[#4E4FEB] [&_a]:underline [&_img]:max-w-full [&_img]:rounded-lg [&_img]:my-4"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(jobData.job_description || 'No description provided.') }}
            />
          </div>

          <div>
            <h2 className="text-xl font-bold text-white mb-4 border-b border-[#262F45] pb-2">Requirements / Qualifications</h2>
            <div 
              className="text-gray-300 leading-relaxed whitespace-pre-wrap [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-2 [&_p]:mb-4 [&_strong]:text-white [&_a]:text-[#4E4FEB] [&_a]:underline [&_img]:max-w-full [&_img]:rounded-lg [&_img]:my-4"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(jobData.job_requirements || 'No requirements provided.') }}
            />
          </div>
        </div>
        
        {/* Footer actions */}
        <div className="border-t border-[#262F45] p-6 flex justify-end bg-[#0B0F1A]">
           <button onClick={onClose} className="bg-[#4E4FEB] text-white border-none py-2.5 px-8 rounded-full text-sm font-semibold cursor-pointer transition-colors duration-200 hover:bg-[#3c3bd9]">Close Preview</button>
        </div>
      </div>
    </div>
  );
};

const AddNewJob = () => {
  const [editorMode, setEditorMode] = useState('visual');
  const [codeContent, setCodeContent] = useState('');
  const [jobIdNumber, setJobIdNumber] = useState('');
  const [previewData, setPreviewData] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const jobToEdit = location.state?.jobToEdit;

  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const fileInputRef = useRef(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
        autolink: true,
      }),
      Image,
      Placeholder.configure({
        placeholder: 'Write the job description here...',
      }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'w-full min-h-[400px] bg-[#0f1523] border-none text-[#F3F4F6] p-6 text-base leading-relaxed resize-y outline-none box-border',
      },
    },
  });

  useEffect(() => {
    if (!editor) return undefined;
    const handleEditorUpdate = () => setCodeContent(editor.getHTML());
    setCodeContent(editor.getHTML());
    editor.on('update', handleEditorUpdate);
    return () => editor.off('update', handleEditorUpdate);
  }, [editor]);

  const applyLink = () => {
    if (linkUrl) {
      editor.chain().focus().extendMarkRange('link').setLink({ href: linkUrl }).run();
    } else {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
    }
    setShowLinkDialog(false);
  };

  useEffect(() => {
    if (jobToEdit) {
      setTimeout(() => {
        const titleInput = document.querySelector('input[placeholder="Enter job title..."]');
        if (titleInput) titleInput.value = jobToEdit.job_title || '';

        const excerptInput = document.querySelector('textarea[placeholder="Write a short summary of this job listing..."]');
        if (excerptInput) excerptInput.value = jobToEdit.excerpt || '';

        const descInput = document.querySelector('textarea[placeholder="Write the job description here..."]');
        if (descInput) descInput.value = jobToEdit.job_description || '';

        if (editor && !editor.isDestroyed) {
          const description = jobToEdit.job_description || '';
          editor.commands.setContent(description);
          setCodeContent(description);
        }

        const reqInput = document.querySelector('textarea[placeholder="- 5+ years of experience in..."]');
        if (reqInput) reqInput.value = jobToEdit.job_requirements || jobToEdit.job_responsibilities || '';

        setJobIdNumber(jobToEdit.job_id_number || '');

        const minSalaryInput = document.querySelector('input[placeholder="Min"]');
        if (minSalaryInput) minSalaryInput.value = jobToEdit.min_salary || '';

        const maxSalaryInput = document.querySelector('input[placeholder="Max"]');
        if (maxSalaryInput) maxSalaryInput.value = jobToEdit.max_salary || '';

        const deadlineInput = document.querySelector('input[type="date"]');
        if (deadlineInput) deadlineInput.value = jobToEdit.deadline || jobToEdit.application_deadline || '';

        const checkItems = (sectionTitle, selectedValuesStr) => {
          if (!selectedValuesStr) return;
          const selectedVals = (Array.isArray(selectedValuesStr) ? selectedValuesStr : selectedValuesStr.split(','))
            .map(s => String(s).trim().toLowerCase().replace(/_/g, ' '));
          const section = Array.from(document.querySelectorAll('h2')).find(h => h.textContent === sectionTitle);
          if (!section) return;
          const parent = section.parentElement;
          const checkboxes = parent.querySelectorAll('input[type="checkbox"]');
          checkboxes.forEach(cb => {
            const label = cb.nextElementSibling?.textContent;
            if (label && selectedVals.includes(label.trim().toLowerCase())) {
              cb.checked = true;
            }
          });
        };

        checkItems('Job Categories', jobToEdit.job_category);
        checkItems('Job Locations', jobToEdit.job_location);
        checkItems('Job Types', jobToEdit.job_work_type);
      }, 0);
    }
  }, [jobToEdit, editor]);

  const getCurrentFormData = () => {
    const title = document.querySelector('input[placeholder="Enter job title..."]')?.value || '';
    const excerpt = document.querySelector('textarea[placeholder="Write a short summary of this job listing..."]')?.value || '';
    
    const descInput = document.querySelector('textarea[placeholder="Write the job description here..."]');
    const desc = editorMode === 'visual' && editor 
      ? editor.getHTML() 
      : (codeContent || descInput?.value || '');

    const requirements = document.querySelector('textarea[placeholder="- 5+ years of experience in..."]')?.value || '';
    const minSalary = document.querySelector('input[placeholder="Min"]')?.value || '';
    const maxSalary = document.querySelector('input[placeholder="Max"]')?.value || '';
    const deadline = document.querySelector('input[type="date"]')?.value || '';
    
    const getCheckedItems = (sectionTitle) => {
      const section = Array.from(document.querySelectorAll('h2')).find(h => h.textContent === sectionTitle);
      if (!section) return [];
      const parent = section.parentElement;
      const checkedInputs = parent.querySelectorAll('input[type="checkbox"]:checked');
      return Array.from(checkedInputs).map(input => input.nextElementSibling?.textContent || '');
    };

    const categories = getCheckedItems('Job Categories');
    const locations = getCheckedItems('Job Locations');
    const types = getCheckedItems('Job Types');

    return {
      job_title: title,
      job_id_number: jobIdNumber.trim() || null,
      job_description: desc,
      excerpt: excerpt,
      job_requirements: requirements,
      job_category: categories.join(', ') || '',
      job_location: locations.join(', ') || '',
      job_work_type: types.join(', ') || '',
      min_salary: minSalary,
      max_salary: maxSalary,
      deadline: deadline,
      is_active: true,
    };
  };

  const handlePublish = async () => {
    const jobData = getCurrentFormData();
    jobData.job_title = jobData.job_title || 'Untitled Job';

    try {
      const token = localStorage.getItem('wp_token');
      const isEditing = Boolean(jobToEdit?.job_listing_id);
      const endpoint = isEditing
        ? apiUrl(`/career/admin/job-listings/${jobToEdit.job_listing_id}/`)
        : apiUrl('/career/admin/job-listings/');
      const response = await axios[isEditing ? 'patch' : 'post'](endpoint, jobData, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      navigate('/job-listings');
    } catch (error) {
      const responseData = error.response?.data;
      const fieldErrors = responseData && typeof responseData === 'object'
        ? Object.entries(responseData)
          .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
          .join('\n')
        : '';
      window.alert(fieldErrors || 'Unable to send job posting to the backend.');
    }
  };

  const handlePreview = () => {
    setPreviewData(getCurrentFormData());
  };

  return (
    <div className="bg-[#0B0F1A] text-[#F3F4F6] min-h-screen p-8 box-border font-sans relative">
      <style>{editorStyles}</style>
      {previewData && <JobPreviewModal jobData={previewData} onClose={() => setPreviewData(null)} />}
      <div className="max-w-[1200px] mx-auto w-full pt-20">

        <div className="flex flex-col lg:flex-row items-start gap-8">
          {/* LEFT COLUMN */}
          <main className="flex-1 flex flex-col gap-6 min-w-0 w-full">
            {/* Job Title Input */}
            <input 
              type="text" 
              className="w-full bg-transparent border-b border-transparent text-[#F3F4F6] text-4xl font-bold py-2 outline-none transition-colors duration-200 placeholder:text-[#6B7280] focus:border-[#262F45]" 
              placeholder="Enter job title..." 
            />

            {/* Job Description Editor */}
            <div className="bg-[#151B2B] border border-[#262F45] rounded-2xl overflow-hidden flex flex-col shadow-md">
              <div className="flex justify-between items-center py-3 px-4 border-b border-[#262F45] bg-[#151B2B]">
                <div className="flex items-center gap-1 relative">
                  <button onClick={() => editor?.chain().focus().toggleBold().run()} className={`bg-transparent border-none cursor-pointer p-2 rounded-md flex items-center justify-center transition-colors duration-200 ${editor?.isActive('bold') ? 'bg-white/10 text-[#F3F4F6]' : 'text-[#9CA3AF] hover:bg-white/5 hover:text-[#F3F4F6]'}`} title="Bold">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path><path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path></svg>
                  </button>
                  <button onClick={() => editor?.chain().focus().toggleItalic().run()} className={`bg-transparent border-none cursor-pointer p-2 rounded-md flex items-center justify-center transition-colors duration-200 ${editor?.isActive('italic') ? 'bg-white/10 text-[#F3F4F6]' : 'text-[#9CA3AF] hover:bg-white/5 hover:text-[#F3F4F6]'}`} title="Italic">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="4" x2="10" y2="4"></line><line x1="14" y1="20" x2="5" y2="20"></line><line x1="15" y1="4" x2="9" y2="20"></line></svg>
                  </button>
                  <div className="w-[1px] h-5 bg-[#262F45] mx-2"></div>
                  <button onClick={() => editor?.chain().focus().toggleBulletList().run()} className={`bg-transparent border-none cursor-pointer p-2 rounded-md flex items-center justify-center transition-colors duration-200 ${editor?.isActive('bulletList') ? 'bg-white/10 text-[#F3F4F6]' : 'text-[#9CA3AF] hover:bg-white/5 hover:text-[#F3F4F6]'}`} title="Bullet List">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                  </button>
                  <button onClick={() => editor?.chain().focus().toggleOrderedList().run()} className={`bg-transparent border-none cursor-pointer p-2 rounded-md flex items-center justify-center transition-colors duration-200 ${editor?.isActive('orderedList') ? 'bg-white/10 text-[#F3F4F6]' : 'text-[#9CA3AF] hover:bg-white/5 hover:text-[#F3F4F6]'}`} title="Numbered List">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="10" y1="6" x2="21" y2="6"></line><line x1="10" y1="12" x2="21" y2="12"></line><line x1="10" y1="18" x2="21" y2="18"></line><path d="M4 6h1v4"></path><path d="M4 10h2"></path><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"></path></svg>
                  </button>
                  <div className="w-[1px] h-5 bg-[#262F45] mx-2"></div>
                  <button onClick={() => { if (editor?.isActive('link')) setLinkUrl(editor.getAttributes('link').href); else setLinkUrl(''); setShowLinkDialog(true); }} className={`bg-transparent border-none cursor-pointer p-2 rounded-md flex items-center justify-center transition-colors duration-200 ${editor?.isActive('link') ? 'bg-white/10 text-[#F3F4F6]' : 'text-[#9CA3AF] hover:bg-white/5 hover:text-[#F3F4F6]'}`} title="Link">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                  </button>
                  <button onClick={() => fileInputRef.current?.click()} className="bg-transparent border-none text-[#9CA3AF] cursor-pointer p-2 rounded-md flex items-center justify-center transition-colors duration-200 hover:bg-white/5 hover:text-[#F3F4F6]" title="Image">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
                  </button>
                  
                  {showLinkDialog && (
                    <div className="absolute top-12 left-1/2 -translate-x-1/2 bg-[#151B2B] border border-[#262F45] rounded-xl p-3 flex gap-2 shadow-2xl z-20 w-[300px]">
                      <input type="url" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} placeholder="https://example.com" className="flex-1 bg-[#0f1523] border border-[#262F45] text-white px-3 py-1.5 rounded-lg text-sm outline-none focus:border-[#4E4FEB]" autoFocus onKeyDown={(e) => { if (e.key === 'Enter') applyLink(); if (e.key === 'Escape') setShowLinkDialog(false); }} />
                      <button onClick={applyLink} className="bg-[#4E4FEB] text-white border-none px-4 py-1.5 rounded-lg text-sm font-medium cursor-pointer hover:bg-[#3c3bd9]">Save</button>
                      <button onClick={() => setShowLinkDialog(false)} className="bg-transparent text-[#9CA3AF] border-none px-2 rounded-lg cursor-pointer hover:text-white">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                      </button>
                    </div>
                  )}
                  <input type="file" ref={fileInputRef} onChange={(e) => { const file = e.target.files[0]; if (file) { const reader = new FileReader(); reader.onload = (event) => { editor?.chain().focus().setImage({ src: event.target.result }).run(); }; reader.readAsDataURL(file); } if (e.target) e.target.value = ''; }} accept="image/*" className="hidden" />
                </div>
                
                <div className="flex bg-[#0B0F1A] rounded-lg p-1">
                  <button 
                    className={`bg-transparent border-none py-1.5 px-3 text-sm font-medium rounded-md cursor-pointer transition-all duration-200 ${editorMode === 'visual' ? 'bg-[#151B2B] text-[#F3F4F6] shadow-sm' : 'text-[#9CA3AF]'}`}
                    onClick={() => setEditorMode('visual')}
                  >
                    Visual
                  </button>
                  <button 
                    className={`bg-transparent border-none py-1.5 px-3 text-sm font-medium rounded-md cursor-pointer transition-all duration-200 ${editorMode === 'code' ? 'bg-[#151B2B] text-[#F3F4F6] shadow-sm' : 'text-[#9CA3AF]'}`}
                    onClick={() => setEditorMode('code')}
                  >
                    Code
                  </button>
                </div>
              </div>
              {editorMode === 'visual' ? (
                <EditorContent editor={editor} />
              ) : (
                  <textarea 
                  className="w-full min-h-[400px] bg-[#0f1523] border-none text-[#F3F4F6] p-6 text-base leading-relaxed resize-y outline-none box-border placeholder:text-[#6B7280]" 
                  placeholder="Write the job description here..."
                  value={codeContent}
                  onChange={(e) => {
                    setCodeContent(e.target.value);
                    editor?.commands.setContent(e.target.value);
                  }}
                ></textarea>
              )}
            </div>

            {/* Job Summary Section */}
            <div className="flex flex-col gap-3">
              <label className="text-xs font-bold text-[#6B7280] tracking-wider uppercase">JOB SUMMARY</label>
              <textarea 
                className="w-full min-h-[100px] bg-[#151B2B] border border-[#262F45] rounded-2xl text-[#F3F4F6] p-4 text-[0.95rem] resize-y outline-none box-border transition-colors duration-200 shadow-sm focus:border-[#4E4FEB] placeholder:text-[#6B7280]" 
                placeholder="Write a short summary of this job listing..."
              ></textarea>
            </div>

            {/* Requirements Section */}
            <div className="flex flex-col gap-3">
              <label className="text-xs font-bold text-[#6B7280] tracking-wider uppercase">REQUIREMENTS / QUALIFICATIONS</label>
              <textarea 
                className="w-full min-h-[150px] bg-[#151B2B] border border-[#262F45] rounded-2xl text-[#F3F4F6] p-4 text-[0.95rem] resize-y outline-none box-border transition-colors duration-200 shadow-sm focus:border-[#4E4FEB] placeholder:text-[#6B7280]" 
                placeholder="- 5+ years of experience in..."
              ></textarea>
            </div>

            {/* Additional Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Salary Range */}
              <div className="flex flex-col gap-3">
                <label className="text-xs font-bold text-[#6B7280] tracking-wider uppercase">SALARY RANGE</label>
                <div className="flex items-center gap-3">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]">$</span>
                    <input type="number" className="w-full bg-[#151B2B] border border-[#262F45] text-[#F3F4F6] py-3 pl-8 pr-4 rounded-xl text-[0.95rem] outline-none transition-colors focus:border-[#4E4FEB]" placeholder="Min" />
                  </div>
                  <span className="text-[#6B7280]">-</span>
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF]">$</span>
                    <input type="number" className="w-full bg-[#151B2B] border border-[#262F45] text-[#F3F4F6] py-3 pl-8 pr-4 rounded-xl text-[0.95rem] outline-none transition-colors focus:border-[#4E4FEB]" placeholder="Max" />
                  </div>
                </div>
              </div>

              {/* Deadline */}
              <div className="flex flex-col gap-3">
                <label className="text-xs font-bold text-[#6B7280] tracking-wider uppercase">APPLICATION DEADLINE</label>
                <input type="date" className="w-full bg-[#151B2B] border border-[#262F45] text-[#F3F4F6] py-3 px-4 rounded-xl text-[0.95rem] outline-none transition-colors focus:border-[#4E4FEB] [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert" />
              </div>
            </div>

            {/* Pinned Action Buttons */}
            <div className="sticky bottom-6 mt-4 p-4 bg-[#151B2B]/90 backdrop-blur-md border border-[#262F45] rounded-2xl flex items-center justify-end gap-4 shadow-xl z-10">
              <button className="bg-transparent border-none text-[#F3F4F6] py-2.5 px-6 rounded-full text-sm font-medium cursor-pointer transition-colors duration-200 hover:text-[#9CA3AF]">Cancel</button>
              <button className="bg-transparent border border-[#262F45] text-[#F3F4F6] py-2.5 px-6 rounded-full text-sm font-medium cursor-pointer transition-colors duration-200 hover:bg-white/5">Save Draft</button>
              <button onClick={handlePublish} className="bg-[#4E4FEB] text-white border-none py-2.5 px-8 rounded-full text-sm font-semibold cursor-pointer transition-colors duration-200 shadow-[0_4px_14px_0_rgba(78,79,235,0.39)] hover:bg-[#3c3bd9]">{jobToEdit ? 'Update Job' : 'Publish Job'}</button>
            </div>
          </main>

          {/* RIGHT COLUMN */}
          <aside className="w-full lg:w-[320px] flex-shrink-0 flex flex-col gap-6">
            
            {/* Publish Card */}
            <div className="bg-[#151B2B] border border-[#262F45] rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold m-0 mb-5 text-[#F3F4F6]">Publish</h2>
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-[#9CA3AF] text-[0.95rem] font-medium">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>
                  Status:
                </div>
                <select className="bg-transparent text-[#F3F4F6] border-none text-[0.95rem] font-medium outline-none cursor-pointer text-right appearance-none [&>option]:bg-[#151B2B]">
                  <option>Draft</option>
                  <option>Published</option>
                </select>
              </div>
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2 text-[#9CA3AF] text-[0.95rem] font-medium">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  Visibility:
                </div>
                <select className="bg-transparent text-[#F3F4F6] border-none text-[0.95rem] font-medium outline-none cursor-pointer text-right appearance-none [&>option]:bg-[#151B2B]">
                  <option>Public</option>
                  <option>Private</option>
                  <option>Internal</option>
                </select>
              </div>
              <div className="mt-6">
                <button onClick={handlePreview} className="w-full bg-transparent border border-[#262F45] text-[#F3F4F6] py-2.5 rounded-full text-sm font-medium cursor-pointer transition-colors duration-200 hover:bg-white/5 hover:border-[#9CA3AF]">Preview Job</button>
              </div>
            </div>

            {/* Job Details Card */}
            <div className="bg-[#151B2B] border border-[#262F45] rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-semibold m-0 mb-5 text-[#F3F4F6]">Job Details</h2>
              <div className="mb-5 last:mb-0">
                <label className="block text-sm text-[#9CA3AF] mb-2 font-medium">Job Status</label>
                <select className="w-full bg-[#0f1523] border border-[#262F45] text-[#F3F4F6] py-2.5 px-3.5 rounded-lg text-[0.95rem] outline-none box-border transition-colors duration-200 focus:border-[#4E4FEB] [&>option]:bg-[#151B2B]">
                  <option>Open</option>
                  <option>Closed</option>
                  <option>Paused</option>
                </select>
              </div>
              <div className="mb-5 last:mb-0">
                <label className="block text-sm text-[#9CA3AF] mb-2 font-medium">Job ID</label>
                <input type="text" value={jobIdNumber} onChange={(e) => setJobIdNumber(e.target.value)} className="w-full bg-[#0f1523] border border-[#262F45] text-[#F3F4F6] py-2.5 px-3.5 rounded-lg text-[0.95rem] outline-none box-border transition-colors duration-200 focus:border-[#4E4FEB]" placeholder="e.g. SP-2023-01" />
              </div>
            </div>

            {/* Job Categories Card */}
            <CheckboxListWithAdd 
              title="Job Categories" 
              addLabel="Category" 
              initialItems={['Analyst', 'Development', 'Engineer', 'Management']} 
              storageKey="jobCategories"
            />

            {/* Job Locations Card */}
            <CheckboxListWithAdd 
              title="Job Locations" 
              addLabel="Location" 
              initialItems={['Remote', 'Onsite', 'Multiple Location', 'North Carolina', 'Iowa']} 
              storageKey="jobLocations"
            />

            {/* Job Types Card */}
            <CheckboxListWithAdd 
              title="Job Types" 
              addLabel="Type" 
              initialItems={['Contract', 'Freelance', 'Full Time', 'Internship']} 
              storageKey="jobTypes"
            />

          </aside>
        </div>
      </div>
    </div>
  );
};

export default AddNewJob;
