import Image from 'next/image';

export interface BrandLogoProps {
  /** full = isotipo + texto Centro Ser | icon = solo isotipo */
  variant?: 'full' | 'icon';
  /** auto = cambia según modo claro/oscuro | light = siempre oscuro (para fondo claro) | dark = siempre claro (para fondo oscuro) */
  tone?: 'auto' | 'light' | 'dark';
  /** Altura en px (ancho proporcional automático) */
  height?: number;
  className?: string;
}

/**
 * Logotipo oficial de Centro Ser (ubicado en public/images/logo/).
 */
export function BrandLogo({
  variant = 'full',
  tone = 'auto',
  height = 32,
  className = '',
}: BrandLogoProps) {
  if (variant === 'icon') {
    return (
      <Image
        src="/images/logo/centro-ser-icono.png"
        alt="Centro Ser"
        width={height}
        height={height}
        priority
        className={`h-auto shrink-0 object-contain ${className}`}
        style={{ height, width: 'auto' }}
      />
    );
  }

  if (tone === 'light') {
    return (
      <Image
        src="/images/logo/centro-ser-oscuro.png"
        alt="Centro Ser"
        width={Math.round(height * 3.8)}
        height={height}
        priority
        className={`shrink-0 object-contain ${className}`}
        style={{ height, width: 'auto' }}
      />
    );
  }

  if (tone === 'dark') {
    return (
      <Image
        src="/images/logo/centro-ser-claro.png"
        alt="Centro Ser"
        width={Math.round(height * 3.8)}
        height={height}
        priority
        className={`shrink-0 object-contain ${className}`}
        style={{ height, width: 'auto' }}
      />
    );
  }

  return (
    <span className={`inline-flex items-center ${className}`}>
      <Image
        src="/images/logo/centro-ser-oscuro.png"
        alt="Centro Ser"
        width={Math.round(height * 3.8)}
        height={height}
        priority
        className="block shrink-0 object-contain dark:hidden"
        style={{ height, width: 'auto' }}
      />
      <Image
        src="/images/logo/centro-ser-claro.png"
        alt="Centro Ser"
        width={Math.round(height * 3.8)}
        height={height}
        priority
        className="hidden shrink-0 object-contain dark:block"
        style={{ height, width: 'auto' }}
      />
    </span>
  );
}
