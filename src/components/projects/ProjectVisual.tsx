import Image from 'next/image';
import { ViewTransition, type CSSProperties } from 'react';
import { projectImage } from './catalog';

/**
 * The project's picture. The shared name lets a card grow into the opening of the detail page.
 * `wide` is the large version; phones get the card file, which is sharp enough for their width.
 */
export function ProjectVisual({ slug, className, wide = false, priority = false }: { slug: string; className: string; wide?: boolean; priority?: boolean }) {
    const image = projectImage(slug);
    if (!image) return null;
    return <ViewTransition name={`visual-${slug}`} share="morph" default="none">
        <div className={className} style={{ '--focus': image.focus } as CSSProperties}>
            <picture>
                {wide && <source media="(max-width: 47.99rem)" srcSet={image.card}/>}
                <Image src={wide ? image.full : image.card} alt="" width={wide ? 1920 : 960} height={wide ? 1080 : 540} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'}/>
            </picture>
        </div>
    </ViewTransition>;
}
