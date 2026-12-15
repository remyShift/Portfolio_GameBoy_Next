'use client';

import { useEffect, useState } from 'react';
import { PROJECTS } from '@/content/facts';
import { SHOWN_PROJECTS, type ShownProject } from '@/portfolios/gameboy/mountain/mountainScreen';
import { paintShop } from '../picture/shop';

type Picture = HTMLImageElement | HTMLCanvasElement;
/** Nothing for a picture on its way, or that never came. */
export type ProjectPictures = Partial<Record<ShownProject, Picture>>;

/** What each project shows on the label of its cartridge and on the screen: small copies made for that, 660 x 400. */
export function useProjectPictures(): ProjectPictures {
  const [pictures, setPictures] = useState<ProjectPictures>(() => ({ 'e-commerce': paintShop() }));

  useEffect(() => {
    let isDiscarded = false;
    for (const project of SHOWN_PROJECTS.filter((shown) => PROJECTS[shown].image)) {
      loadImage(`/assets/img/cartridges/${project}.webp`).then((image) => {
        if (!isDiscarded) setPictures((loaded) => ({ ...loaded, [project]: image }));
      }, console.error);
    }
    return () => {
      isDiscarded = true;
    };
  }, []);

  return pictures;
}

async function loadImage(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}
