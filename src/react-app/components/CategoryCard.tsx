import { useNavigate } from 'react-router';

interface CategoryCardProps {
  title: string;
  emoji: string;
  categoryKey: string;
}

export default function CategoryCard({ title, emoji, categoryKey }: CategoryCardProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/categoria/${categoryKey}`);
  };

  return (
    <div 
      onClick={handleClick}
      className="flex flex-col items-center p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-all cursor-pointer border border-gray-100 hover:bg-yellow-50"
    >
      <div className="h-16 w-16 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-full flex items-center justify-center mb-3 shadow-md">
        <span className="text-2xl">{emoji}</span>
      </div>
      <h3 className="text-sm font-medium text-gray-900 text-center leading-tight">
        {title}
      </h3>
    </div>
  );
}
