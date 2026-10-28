export type SlideLayout = 'text-only' | 'image-only' | 'text-image';

export interface TitleSlide {
  id: string;
  type: 'title';
  title: string;
  subtitle?: string;
}

export interface ContentSlide {
  id: string;
  type: 'content';
  layout: SlideLayout;
  title: string;
  text?: string;
  imageUrl?: string;
}

export type Slide = TitleSlide | ContentSlide;
