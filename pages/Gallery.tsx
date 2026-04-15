
import React, { useState, useEffect, useRef } from 'react';
import { GalleryItem } from '../types';
import { getGallery, addPhotoToGallery, deletePhotoFromGallery } from '../services/storage';
import { Image, Plus, Trash2, Calendar, Tag, X, UploadCloud, ZoomIn, Loader2 } from 'lucide-react';

interface GalleryProps {
  currentCycle: string;
}

// Helper to compress image
const compressImage = (file: File, maxWidth: number, quality: number): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = document.createElement('img');
            img.src = event.target?.result as string;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                // Calculate new dimensions
                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;
                
                const ctx = canvas.getContext('2d');
                if(!ctx) {
                     reject(new Error('Canvas context not available'));
                     return;
                }
                
                // Draw and compress
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.onerror = (err) => reject(err);
        };
        reader.onerror = (err) => reject(err);
    });
};

const Gallery: React.FC<GalleryProps> = ({ currentCycle }) => {
  const [photos, setPhotos] = useState<GalleryItem[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);

  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [newCategory, setNewCategory] = useState<'EVENT' | 'TRAINING' | 'CLOSING' | 'OTHER'>('EVENT');
  const [newImageBase64, setNewImageBase64] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadGallery();
  }, [currentCycle]);

  const loadGallery = () => {
    const data = getGallery(currentCycle);
    setPhotos(data);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check input file size sanity (10MB)
    if (file.size > 10 * 1024 * 1024) {
        alert("A imagem selecionada é muito grande (Máx 10MB).");
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
    }

    setIsCompressing(true);
    setNewImageBase64(null);

    try {
        // MORE AGGRESSIVE COMPRESSION: Max 800px width, 60% quality
        const compressedBase64 = await compressImage(file, 800, 0.6);
        setNewImageBase64(compressedBase64);
    } catch (err) {
        console.error("Erro na compressão:", err);
        alert("Erro ao processar a imagem. Tente outra foto.");
    } finally {
        setIsCompressing(false);
    }
  };

  const handleSave = () => {
    if (!newTitle || !newImageBase64) return;

    const newItem: GalleryItem = {
        id: Date.now().toString(),
        title: newTitle,
        date: newDate,
        category: newCategory,
        imageBase64: newImageBase64
    };

    const success = addPhotoToGallery(currentCycle, newItem);
    
    if (success) {
        loadGallery();
        resetForm();
        setIsAddModalOpen(false);
    } else {
        alert("Não foi possível salvar a foto! O armazenamento do navegador está cheio.\n\nVá em Configurações > Otimizar Espaço para liberar memória.");
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Tem certeza que deseja excluir esta foto?")) {
        deletePhotoFromGallery(currentCycle, id);
        loadGallery();
        if (selectedImage?.id === id) setSelectedImage(null);
    }
  };

  const resetForm = () => {
    setNewTitle('');
    setNewDate(new Date().toISOString().split('T')[0]);
    setNewCategory('EVENT');
    setNewImageBase64(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
        case 'EVENT': return { label: 'Evento', color: 'bg-blue-100 text-blue-700' };
        case 'TRAINING': return { label: 'Treinamento', color: 'bg-emerald-100 text-emerald-700' };
        case 'CLOSING': return { label: 'Encerramento', color: 'bg-purple-100 text-purple-700' };
        default: return { label: 'Outros', color: 'bg-gray-100 text-gray-700' };
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Galeria de Fotos</h2>
          <p className="text-gray-500 text-sm">Registre os momentos do ciclo {currentCycle}.</p>
        </div>
        
        <button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg flex items-center justify-center transition-colors shadow-sm font-bold"
        >
            <Plus size={20} className="mr-2" />
            Adicionar Foto
        </button>
      </div>

      {photos.length === 0 ? (
        <div className="bg-white rounded-xl p-16 text-center text-gray-500 border border-gray-200 border-dashed flex flex-col items-center">
            <div className="bg-gray-50 p-6 rounded-full mb-4">
                <Image size={48} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-bold text-gray-700 mb-2">Galeria Vazia</h3>
            <p className="max-w-md mx-auto mb-6">Nenhuma foto adicionada para este ciclo ainda. Registre treinamentos, eventos e a festa de encerramento aqui.</p>
            <button 
                onClick={() => setIsAddModalOpen(true)}
                className="text-emerald-600 font-bold hover:underline"
            >
                Adicionar primeira foto
            </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {photos.map(photo => {
                const cat = getCategoryLabel(photo.category);
                return (
                    <div key={photo.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden group hover:shadow-md transition-shadow">
                        <div 
                            className="h-48 w-full bg-gray-100 relative overflow-hidden cursor-pointer"
                            onClick={() => setSelectedImage(photo)}
                        >
                            <img 
                                src={photo.imageBase64} 
                                alt={photo.title} 
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                                <ZoomIn className="text-white drop-shadow-md" size={32} />
                            </div>
                        </div>
                        <div className="p-4">
                            <div className="flex justify-between items-start mb-2">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${cat.color}`}>
                                    {cat.label}
                                </span>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); handleDelete(photo.id); }}
                                    className="text-gray-400 hover:text-red-500 transition-colors"
                                    title="Excluir"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                            <h3 className="font-bold text-gray-800 text-sm mb-1 truncate" title={photo.title}>{photo.title}</h3>
                            <div className="flex items-center text-xs text-gray-500">
                                <Calendar size={12} className="mr-1" />
                                {new Date(photo.date).toLocaleDateString('pt-BR')}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
      )}

      {/* Upload Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-gray-800">Nova Foto</h3>
                    <button onClick={() => { setIsAddModalOpen(false); resetForm(); }} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>
                <div className="p-6 space-y-4">
                    {/* Image Preview Area */}
                    <div 
                        className={`w-full h-40 rounded-lg border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-colors overflow-hidden relative ${newImageBase64 ? 'border-emerald-500' : 'border-gray-300 hover:border-emerald-400 bg-gray-50'}`}
                        onClick={() => !isCompressing && fileInputRef.current?.click()}
                    >
                        {isCompressing ? (
                             <div className="flex flex-col items-center text-emerald-600">
                                 <Loader2 className="animate-spin mb-2" size={32} />
                                 <span className="text-xs font-bold">Otimizando imagem...</span>
                             </div>
                        ) : newImageBase64 ? (
                            <img src={newImageBase64} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                            <>
                                <UploadCloud size={32} className="text-gray-400 mb-2" />
                                <p className="text-sm text-gray-500 font-medium">Clique para selecionar imagem</p>
                                <p className="text-xs text-gray-400 mt-1">Otimização automática</p>
                            </>
                        )}
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleFileChange}
                            disabled={isCompressing}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Título / Descrição</label>
                        <input 
                            type="text" 
                            className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                            placeholder="Ex: Treinamento de SGU"
                            value={newTitle}
                            onChange={e => setNewTitle(e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Data</label>
                            <input 
                                type="date" 
                                className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                                value={newDate}
                                onChange={e => setNewDate(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                            <select 
                                className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 text-sm bg-white"
                                value={newCategory}
                                onChange={e => setNewCategory(e.target.value as any)}
                            >
                                <option value="EVENT">Evento</option>
                                <option value="TRAINING">Treinamento</option>
                                <option value="CLOSING">Encerramento</option>
                                <option value="OTHER">Outros</option>
                            </select>
                        </div>
                    </div>

                    <button 
                        onClick={handleSave}
                        disabled={!newTitle || !newImageBase64 || isCompressing}
                        className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-bold rounded-lg transition-colors mt-2 flex items-center justify-center"
                    >
                        {isCompressing ? "Processando..." : "Salvar na Galeria"}
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Lightbox / Image Viewer */}
      {selectedImage && (
        <div 
            className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4 animate-fade-in"
            onClick={() => setSelectedImage(null)}
        >
            <button 
                className="absolute top-4 right-4 text-white hover:text-gray-300"
                onClick={() => setSelectedImage(null)}
            >
                <X size={32} />
            </button>
            <div className="max-w-4xl max-h-screen w-full flex flex-col items-center" onClick={e => e.stopPropagation()}>
                <img 
                    src={selectedImage.imageBase64} 
                    alt={selectedImage.title} 
                    className="max-h-[80vh] max-w-full rounded-lg shadow-2xl object-contain"
                />
                <div className="mt-4 text-center text-white">
                    <h3 className="text-xl font-bold">{selectedImage.title}</h3>
                    <p className="text-gray-300 text-sm mt-1">
                        {getCategoryLabel(selectedImage.category).label} • {new Date(selectedImage.date).toLocaleDateString('pt-BR')}
                    </p>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Gallery;
