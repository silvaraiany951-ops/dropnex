import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { PlayCircle, Clock } from 'lucide-react';

interface Video {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  video_url: string;
  category: string | null;
  duration: string | null;
  created_at: string;
}

export const Videos = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    loadVideos();
  }, []);

  const loadVideos = async () => {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .order('created_at', { ascending: false });

      if (data && !error) {
        setVideos(data);
      }
    } catch (error) {
      console.error('Error loading videos:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...new Set(videos.map((v) => v.category).filter(Boolean))];

  const filteredVideos =
    selectedCategory === 'all'
      ? videos
      : videos.filter((v) => v.category === selectedCategory);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Vídeos Tutoriais</h1>
        <p className="text-slate-400">Aprenda a usar a plataforma com nossos tutoriais</p>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                selectedCategory === category
                  ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-500/30'
                  : 'bg-slate-700/50 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {category === 'all' ? 'Todos' : category}
            </button>
          ))}
        </div>
      </div>

      {filteredVideos.length === 0 ? (
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 p-12 text-center">
          <PlayCircle size={48} className="mx-auto text-slate-600 mb-4" />
          <p className="text-slate-400 text-lg">Nenhum vídeo encontrado nesta categoria</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((video) => (
            <div
              key={video.id}
              className="bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700/50 overflow-hidden hover:border-slate-600/50 transition-all group cursor-pointer"
            >
              <div className="relative h-48 bg-slate-900/50 overflow-hidden">
                {video.thumbnail_url ? (
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <PlayCircle size={64} className="text-slate-600" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="bg-blue-600 rounded-full p-4">
                    <PlayCircle size={32} className="text-white" />
                  </div>
                </div>
                {video.duration && (
                  <div className="absolute bottom-3 right-3 bg-black/80 backdrop-blur-sm px-2 py-1 rounded text-white text-xs font-medium flex items-center gap-1">
                    <Clock size={12} />
                    {video.duration}
                  </div>
                )}
              </div>

              <div className="p-4">
                {video.category && (
                  <span className="inline-block px-2 py-1 bg-blue-500/10 text-blue-400 rounded text-xs font-medium mb-2">
                    {video.category}
                  </span>
                )}
                <h3 className="text-white font-semibold mb-2 line-clamp-2">{video.title}</h3>
                {video.description && (
                  <p className="text-slate-400 text-sm line-clamp-2 mb-4">{video.description}</p>
                )}
                <button className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white py-2 rounded-lg font-medium hover:from-blue-700 hover:to-blue-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30">
                  <PlayCircle size={18} />
                  Assistir Aula
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-sm rounded-xl border border-blue-500/30 p-6">
        <h3 className="text-lg font-semibold text-white mb-2">Precisa de Ajuda?</h3>
        <p className="text-slate-300 mb-4">
          Explore nossos tutoriais em vídeo para aprender a usar todos os recursos da plataforma.
          Se ainda tiver dúvidas, entre em contato com nosso suporte.
        </p>
        <button className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-2 rounded-lg font-medium hover:from-blue-700 hover:to-blue-600 transition-all shadow-lg shadow-blue-500/30">
          Abrir Chamado de Suporte
        </button>
      </div>
    </div>
  );
};
