import Image from 'next/image';

interface LogoProps {
  className?: string;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({ className = '', showText = true, size = 'md' }: LogoProps) {
  const sizeClasses = {
    sm: 48,
    md: 64,
    lg: 96,
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <Image
        src="/john_wick.png"
        alt="John Wick VetLine Logo"
        width={sizeClasses[size]}
        height={sizeClasses[size]}
        className="rounded-full"
      />
      {showText && (
        <div className="flex flex-col leading-tight">
          <span className={`${textSizeClasses[size]} font-bold text-primary`}>
            John Wick VetLine
          </span>
          {size !== 'sm' && (
            <span className="text-xs text-muted-foreground italic">
              Calm care when you need it most
            </span>
          )}
        </div>
      )}
    </div>
  );
}