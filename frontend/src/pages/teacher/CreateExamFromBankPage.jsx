import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { examService, questionService } from '../../services';
import ViewExamModal from './ViewExamModal';

const levels = ['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao'];

const CreateExamFromBankPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initLoading, setInitLoading] = useState(true);
  
  const [subjectsList, setSubjectsList] = useState([]);
  const [chaptersBySubject, setChaptersBySubject] = useState({});
  const [questionStats, setQuestionStats] = useState({}); // { subject: { chapter: { level: { MultipleChoice: count, Essay: count } } } }
  
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    duration: 45,
  });
  
  const [matrix, setMatrix] = useState([]);
  const [errors, setErrors] = useState({});
  const [previewData, setPreviewData] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewing, setPreviewing] = useState(false);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await questionService.getAll();
        const questions = res.data.data;
        
        const subjectsSet = new Set();
        const chaptersMap = {}; // { subject: Set(chapters) }
        const stats = {};
        
        questions.forEach(q => {
          const subj = q.subject;
          const chap = q.chapter || 'Chưa phân loại';
          const lvl = q.level || 'Nhận biết';
          const type = q.type || 'MultipleChoice';
          
          subjectsSet.add(subj);
          
          if (!chaptersMap[subj]) chaptersMap[subj] = new Set();
          chaptersMap[subj].add(chap);
          
          if (!stats[subj]) stats[subj] = {};
          if (!stats[subj][chap]) stats[subj][chap] = {};
          if (!stats[subj][chap][lvl]) stats[subj][chap][lvl] = { MultipleChoice: 0, Essay: 0 };
          
          stats[subj][chap][lvl][type] += 1;
        });
        
        const sList = Array.from(subjectsSet);
        setSubjectsList(sList);
        
        const cMapArr = {};
        Object.keys(chaptersMap).forEach(key => {
          cMapArr[key] = Array.from(chaptersMap[key]);
        });
        setChaptersBySubject(cMapArr);
        setQuestionStats(stats);
        
        if (sList.length > 0) {
          setFormData(f => ({ ...f, subject: sList[0] }));
        }

      } catch (error) {
        toast.error('Lỗi tải dữ liệu ngân hàng câu hỏi');
      } finally {
        setInitLoading(false);
      }
    };
    
    fetchQuestions();
  }, []);

  // Whenever subject changes, reset matrix
  useEffect(() => {
    setMatrix([]);
  }, [formData.subject]);

  const handleSubjectChange = (e) => {
    setFormData({ ...formData, subject: e.target.value });
    if (errors.subject) setErrors({ ...errors, subject: null });
  };

  const currentChapters = chaptersBySubject[formData.subject] || [];

  const addChapterToMatrix = (chapter) => {
    if (matrix.find(m => m.chapter === chapter)) {
      toast.error('Chương này đã được thêm vào ma trận!');
      return;
    }
    setMatrix([...matrix, { id: Date.now(), chapter, config: {} }]);
  };

  const removeChapterFromMatrix = (chapterId) => {
    setMatrix(matrix.filter(m => m.id !== chapterId));
  };

  const updateMatrixConfig = (chapterId, level, type, count) => {
    setMatrix(prev => prev.map(m => {
      if (m.id === chapterId) {
        const newConfig = { ...m.config };
        if (!newConfig[level]) newConfig[level] = { MultipleChoice: 0, Essay: 0 };
        newConfig[level][type] = parseInt(count) || 0;
        return { ...m, config: newConfig };
      }
      return m;
    }));
  };

  const validateForm = () => {
    let newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Tên đề thi bắt buộc";
    if (!formData.subject) newErrors.subject = "Môn học bắt buộc";
    if (formData.duration <= 0) newErrors.duration = "Thời gian thi phải lớn hơn 0";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return false;
    }
    return true;
  };

  const getApiMatrixPayload = () => {
    const payloadMatrix = [];
    matrix.forEach(m => {
      Object.keys(m.config).forEach(lvl => {
        if (m.config[lvl].MultipleChoice > 0) {
          payloadMatrix.push({ chapter: m.chapter === 'Chưa phân loại' ? null : m.chapter, level: lvl, type: 'MultipleChoice', count: m.config[lvl].MultipleChoice });
        }
        if (m.config[lvl].Essay > 0) {
          payloadMatrix.push({ chapter: m.chapter === 'Chưa phân loại' ? null : m.chapter, level: lvl, type: 'Essay', count: m.config[lvl].Essay });
        }
      });
    });
    return payloadMatrix;
  };

  const checkMaxLimits = (payloadMatrix) => {
    for (let c of payloadMatrix) {
      const dbChapter = c.chapter || 'Chưa phân loại';
      const maxCount = questionStats[formData.subject]?.[dbChapter]?.[c.level]?.[c.type] || 0;
      if (c.count > maxCount) {
        toast.error(`Nội dung "${dbChapter}" không đủ câu hỏi ${c.type === 'MultipleChoice' ? 'Trắc nghiệm' : 'Tự luận'} mức ${c.level}. Yêu cầu: ${c.count}, Tối đa: ${maxCount}`);
        return false;
      }
    }
    return true;
  };

  const handlePreview = async () => {
    if (!validateForm()) return;
    
    const payloadMatrix = getApiMatrixPayload();
    if (payloadMatrix.length === 0) {
      toast.error('Vui lòng thiết lập ít nhất 1 câu hỏi trong ma trận!');
      return;
    }

    if (!checkMaxLimits(payloadMatrix)) return;

    setPreviewing(true);
    try {
      const payload = {
        title: formData.title,
        subject: formData.subject,
        duration: parseInt(formData.duration),
        matrix: payloadMatrix
      };
      
      const res = await examService.previewMatrix(payload);
      setPreviewData(res.data.data);
      setIsPreviewOpen(true);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi tải bản xem trước đề thi');
    } finally {
      setPreviewing(false);
    }
  };

  const handleSubmit = async (isPublish = false) => {
    if (!validateForm()) return;

    const payloadMatrix = getApiMatrixPayload();
    if (payloadMatrix.length === 0) {
      toast.error('Vui lòng thiết lập ít nhất 1 câu hỏi trong ma trận!');
      return;
    }

    if (!checkMaxLimits(payloadMatrix)) return;

    setLoading(true);
    try {
      const payload = {
        title: formData.title,
        subject: formData.subject,
        duration: parseInt(formData.duration),
        matrix: payloadMatrix,
      };

      const res = await examService.createMatrix(payload);
      const newExamId = res.data.data.id;

      if (isPublish) {
        await examService.publish(newExamId);
        toast.success('Tạo và xuất bản đề thi thành công!');
      } else {
        toast.success('Tạo đề thi thành công!');
      }

      navigate('/teacher/exams/create');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lỗi khi tạo đề thi');
    } finally {
      setLoading(false);
    }
  };

  if (initLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="flex flex-col items-center">
          <box-icon name='loader-alt' animation='spin' color='#155AFA' size='40px'></box-icon>
          <p className="mt-4 font-semibold text-slate-500">Đang tải cấu trúc dữ liệu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full p-6 font-sans flex flex-col min-h-screen">
      
      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="w-full md:justify-start flex items-center gap-4">
          <button onClick={() => navigate('/teacher/exams/create')} className="flex shrink-0 h-10 w-10 items-center justify-center rounded-[50%] bg-white border border-slate-200 hover:bg-slate-50 transition-colors">
            <box-icon name='arrow-back' size='20px' color='#64748B'></box-icon>
          </button>
          <div>
            <h1 className="text-[20px] md:text-[24px] font-bold tracking-tight text-slate-800">Tạo đề thi từ ngân hàng</h1>
            <p className="mt-1 text-[13px] md:text-sm text-slate-500">Thiết lập cấu trúc ma trận để hệ thống chọn ngẫu nhiên</p>
          </div>
        </div>
        <div className="flex flex-wrap md:flex-nowrap items-center gap-2.5 w-full md:w-auto mt-2 md:mt-0 md:justify-end">
          <button 
            type="button" 
            disabled={previewing || loading}
            onClick={handlePreview}
            className="flex-1 md:flex-none flex justify-center items-center gap-2 rounded-lg border border-indigo-500 bg-indigo-50 px-3 md:px-5 py-2 md:py-2.5 text-[13px] md:text-[14px] font-bold text-indigo-600 transition hover:bg-indigo-100 disabled:opacity-50"
          >
             {previewing ? <box-icon name='loader-alt' animation='spin' color='currentColor' size="18px"></box-icon> : <box-icon name="show" color="currentColor" size="18px"></box-icon>}
             Xem trước
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1">
        
        {/* Left pane: Chapters List */}
        <div className="lg:col-span-1 border border-slate-200 bg-white rounded-2xl p-4 shadow-sm flex flex-col">
          <div className="mb-4">
            <label className="text-sm font-semibold text-slate-700 block mb-2">Môn học</label>
            <select
              value={formData.subject}
              onChange={handleSubjectChange}
              className={`w-full rounded-lg border py-2 px-3 text-[14px] focus:outline-none ${errors.subject ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#155AFA]'}`}
            >
              {subjectsList.length === 0 && <option value="">Không có dữ liệu</option>}
              {subjectsList.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.subject && <p className="text-[12px] text-red-500 mt-1">{errors.subject}</p>}
          </div>
          
          <h3 className="font-bold text-slate-800 text-[14px] mb-3 border-b pb-2">Nội dung kiến thức</h3>
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {currentChapters.length === 0 ? (
              <p className="text-[13px] text-slate-500 text-center py-4">Chưa có dữ liệu chương/bài</p>
            ) : (
              currentChapters.map(chapter => (
                <div key={chapter} className="flex items-start justify-between p-2.5 rounded-lg border border-slate-100 hover:border-[#155AFA] bg-slate-50 hover:bg-blue-50/50 transition-colors group">
                  <span className="text-[13px] font-medium text-slate-700 leading-snug">{chapter}</span>
                  <button 
                    onClick={() => addChapterToMatrix(chapter)}
                    className="shrink-0 h-6 w-6 ml-2 rounded bg-white border border-slate-200 text-slate-400 group-hover:text-[#155AFA] group-hover:border-[#155AFA] flex items-center justify-center transition-colors"
                  >
                    <box-icon name='plus' size='20px' color='currentColor'></box-icon>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right pane: Setup Form & Matrix Table */}
        <div className="lg:col-span-3 border border-slate-200 bg-white rounded-2xl shadow-sm flex flex-col overflow-hidden">
          
          <div className="p-5 border-b border-slate-200 bg-slate-50/50 flex gap-6 flex-wrap">
            <div className="flex-1 min-w-[200px] space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Tên đề thi <span className="text-red-500">*</span></label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={(e) => {
                  setFormData({...formData, title: e.target.value});
                  if (errors.title) setErrors({...errors, title: null});
                }}
                className={`w-full rounded-lg border py-2.5 px-3 text-[14px] focus:outline-none ${errors.title ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#155AFA]'}`}
                placeholder="VD: Kiểm tra Giữa Kì 1"
              />
              {errors.title && <p className="text-[12px] text-red-500 mt-1">{errors.title}</p>}
            </div>
            
            <div className="w-[200px] space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Thời gian (Phút) <span className="text-red-500">*</span></label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={(e) => {
                  setFormData({...formData, duration: e.target.value});
                  if (errors.duration) setErrors({...errors, duration: null});
                }}
                className={`w-full rounded-lg border py-2.5 px-3 text-[14px] focus:outline-none ${errors.duration ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#155AFA]'}`}
              />
              {errors.duration && <p className="text-[12px] text-red-500 mt-1">{errors.duration}</p>}
            </div>
          </div>

          <div className="p-5 overflow-x-auto flex-1">
            <h3 className="font-bold text-slate-800 text-[16px] mb-4">Ma trận đề thi</h3>
            
            {matrix.length === 0 ? (
              <div className="py-12 bg-slate-50 border border-slate-200 border-dashed rounded-xl flex flex-col items-center justify-center text-center">
                <box-icon name='table' color='#A0AAB4' size='40px'></box-icon>
                <p className="mt-3 text-sm font-semibold text-slate-600">Bảng ma trận trống</p>
                <p className="mt-1 text-[13px] text-slate-500">Hãy chọn nội dung kiến thức ở cột trái để bắt đầu tạo ma trận.</p>
              </div>
            ) : (
              <div className="min-w-[800px] border border-slate-200 rounded-lg overflow-hidden relative pb-16">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#E9ECFB] text-slate-700">
                    <tr>
                      <th className="border-b border-r border-slate-200 p-2.5 text-[12px] font-bold text-center w-12" rowSpan={2}>STT</th>
                      <th className="border-b border-r border-slate-200 p-2.5 text-[12px] font-bold w-[25%]" rowSpan={2}>Nội dung kiến thức</th>
                      <th className="border-b border-slate-200 p-2.5 text-[12px] font-bold text-center" colSpan={4}>Mức độ nhận thức (Số câu)</th>
                      <th className="border-b border-l border-r border-slate-200 p-2.5 text-[12px] font-bold text-center w-16" rowSpan={2}>Tổng</th>
                      <th className="border-b border-slate-200 p-2.5 text-[12px] font-bold text-center w-12" rowSpan={2}>x</th>
                    </tr>
                    <tr>
                      {levels.map(lvl => (
                        <th key={lvl} className="border-b border-r border-slate-200 p-2 text-[11px] font-semibold text-center whitespace-nowrap bg-blue-50/50">
                          {lvl} <br/> <span className="text-[10px] text-slate-500 font-normal">(TN / TL)</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {matrix.map((row, index) => {
                      const stats = questionStats[formData.subject]?.[row.chapter] || {};
                      
                      let rowTotal = 0;
                      levels.forEach(lvl => {
                        rowTotal += (row.config[lvl]?.MultipleChoice || 0);
                        rowTotal += (row.config[lvl]?.Essay || 0);
                      });

                      return (
                        <tr key={row.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                          <td className="p-2 border-r border-slate-200 text-center text-[12px] text-slate-500">{index + 1}</td>
                          <td className="p-2 border-r border-slate-200 text-[13px] font-medium text-slate-800">{row.chapter}</td>
                          
                          {levels.map(lvl => {
                            const availableMc = stats[lvl]?.MultipleChoice || 0;
                            const availableEs = stats[lvl]?.Essay || 0;
                            
                            return (
                              <td key={lvl} className="p-1 border-r border-slate-200" title={`TN hiện có: ${availableMc} | TL hiện có: ${availableEs}`}>
                                <div className="flex items-center justify-center gap-1">
                                  <input 
                                    type="number"
                                    min={0}
                                    max={availableMc}
                                    value={row.config[lvl]?.MultipleChoice || ''}
                                    onChange={(e) => updateMatrixConfig(row.id, lvl, 'MultipleChoice', e.target.value)}
                                    className="w-[38px] text-center bg-white border border-slate-200 text-[12px] p-1 rounded focus:outline-none focus:border-[#155AFA]"
                                    placeholder="TN"
                                    title={`Trắc nghiệm (Tối đa: ${availableMc})`}
                                  />
                                  <span className="text-slate-300">/</span>
                                  <input 
                                    type="number"
                                    min={0}
                                    max={availableEs}
                                    value={row.config[lvl]?.Essay || ''}
                                    onChange={(e) => updateMatrixConfig(row.id, lvl, 'Essay', e.target.value)}
                                    className="w-[38px] text-center bg-white border border-slate-200 text-[12px] p-1 rounded focus:outline-none focus:border-[#155AFA]"
                                    placeholder="TL"
                                    title={`Tự luận (Tối đa: ${availableEs})`}
                                  />
                                </div>
                                <div className="text-[9px] text-center text-slate-400 mt-1">
                                  Kho: <span className="text-blue-500 font-semibold">{availableMc}</span> | <span className="text-orange-500 font-semibold">{availableEs}</span>
                                </div>
                              </td>
                            )
                          })}
                          
                          <td className="p-2 border-r border-l border-slate-200 text-center font-bold text-slate-700 text-[13px]">{rowTotal}</td>
                          <td className="p-2 text-center text-[13px]">
                            <button onClick={() => removeChapterFromMatrix(row.id)} className="text-red-400 hover:text-red-600 transition-colors">
                              <box-icon name="trash" size="18px" color="currentColor"></box-icon>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-slate-50 font-bold text-[13px] text-slate-800">
                    <tr>
                      <td colSpan={2} className="p-3 border-r border-slate-200 text-center">TỔNG CỘNG</td>
                      {levels.map(lvl => {
                        let totalLvlMc = 0;
                        let totalLvlEs = 0;
                        matrix.forEach(row => {
                          totalLvlMc += (row.config[lvl]?.MultipleChoice || 0);
                          totalLvlEs += (row.config[lvl]?.Essay || 0);
                        });
                        return (
                          <td key={lvl} className="p-2 border-r border-slate-200 text-center text-[12px]">
                            <span className="text-blue-600">{totalLvlMc}</span> / <span className="text-orange-600">{totalLvlEs}</span>
                          </td>
                        );
                      })}
                      <td className="p-3 border-r border-l border-slate-200 text-center text-[#155AFA]">
                        {matrix.reduce((sum, row) => {
                          let rSum = 0;
                          levels.forEach(lvl => {
                            rSum += (row.config[lvl]?.MultipleChoice || 0);
                            rSum += (row.config[lvl]?.Essay || 0);
                          });
                          return sum + rSum;
                        }, 0)}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>

                {/* Info Note */}
                <div className="p-3 bg-orange-50/50 text-[11px] text-orange-800 leading-relaxed border-t border-orange-100 flex flex-col gap-1">
                  <p>* <span className="font-semibold">STT:</span> Số thứ tự của nội dung kiến thức được chọn.</p>
                  <p>* <span className="font-semibold">Nội dung kiến thức:</span> Lấy từ tên Chương/Bài học có sẵn trong kho tùy theo Môn học.</p>
                  <p>* Bạn chỉ có thể nhập số câu bằng hoặc nhỏ hơn số lượng câu hỏi đang có trong kho báo cáo ở mỗi ô (Kho: TN | TL).</p>
                  <p>* Hệ thống sẽ bốc xuất câu hỏi ngẫu nhiên đáp ứng đúng theo ma trận đề cương được thiết lập.</p>
                </div>

              </div>
            )}
          </div>
        </div>
      </div>
      
      <ViewExamModal
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        examData={previewData}
        initialData={previewData}
        actions={
          <>
            <button
              onClick={() => { setIsPreviewOpen(false); handleSubmit(false); }}
              disabled={loading || previewing}
              className="flex items-center justify-center gap-2 rounded-lg bg-emerald-500 px-6 py-2.5 text-[14px] font-bold text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-50"
            >
              {loading ? <box-icon name='loader-alt' animation='spin' color='#ffffff'></box-icon> : <box-icon name='save' color="#ffffff" size="18px"></box-icon>}
              Lưu bản nháp
            </button>
            <button
              onClick={() => { setIsPreviewOpen(false); handleSubmit(true); }}
              disabled={loading || previewing}
              className="flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-6 py-2.5 text-[14px] font-bold text-white shadow-sm transition hover:bg-amber-600 disabled:opacity-50"
            >
              <box-icon name='cloud-upload' color="#ffffff" size="18px"></box-icon>
              Lưu & Xuất bản
            </button>
          </>
        }
      />
    </div>
  );
};

export default CreateExamFromBankPage;
