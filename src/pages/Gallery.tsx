import React from "react";
import Header from "@/components/Header";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { useGallery } from "@/hooks/useGallery";
import Autoplay from "embla-carousel-autoplay";
import { useTranslation } from "react-i18next";

const Gallery = () => {
  const { t } = useTranslation();
  const { images, loading } = useGallery();

  const plugin = React.useRef(
    Autoplay({
      delay: 7000,
      stopOnInteraction: true,
    })
  );

  /**
   * Creates an optimized Supabase image URL.
   *
   * Original:
   * /storage/v1/object/public/bucket/file.jpg
   *
   * Optimized:
   * /storage/v1/render/image/public/bucket/file.jpg?width=800&quality=75
   */
  const getOptimizedImageUrl = (
    url: string,
    width = 800,
    quality = 75
  ) => {
    if (!url) return "/placeholder.svg";

    if (!url.includes("/storage/v1/object/public/")) {
      return url;
    }

    return (
      url.replace(
        "/storage/v1/object/public/",
        "/storage/v1/render/image/public/"
      ) + `?width=${width}&quality=${quality}`
    );
  };

  const heroImages = [
    {
      src: "/lovable-uploads/01971fdd-2225-4207-8884-ed6cc8f94713.png",
      alt: "Modern wooden house with vertical panels in natural setting",
    },
    {
      src: "/lovable-uploads/349c3aec-dd39-4d32-9ccd-aa47ec139e57.png",
      alt: "Contemporary wood-clad house",
    },
    {
      src: "/lovable-uploads/a9bc92c2-f3e1-405d-a0b4-38d5614ac1be.png",
      alt: "Modern wooden house with warm lighting",
    },
  ];

  return (
    <div className="flex w-full max-w-[1728px] flex-col items-center mx-auto min-h-screen overflow-x-hidden">
      <div className="flex flex-col items-center w-full bg-white">
        <Header />

        {/* ================================
            HERO
        ================================= */}
        <section className="relative w-full px-8 max-md:px-5 max-sm:px-4">
          <Carousel
            plugins={[plugin.current]}
            className="w-full"
            onMouseEnter={plugin.current.stop}
            onMouseLeave={plugin.current.reset}
          >
            <CarouselContent>
              {heroImages.map((image, index) => (
                <CarouselItem key={image.src}>
                  <div className="relative w-full aspect-[16/7] max-md:aspect-[16/8] overflow-hidden rounded-[28px]">
                    <img
                      src={image.src}
                      alt={image.alt}
                      className="absolute inset-0 w-full h-full object-cover"
                      loading={index === 0 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      decoding="async"
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          {/* Hero title */}
          <div className="absolute bottom-8 left-16 max-md:left-8 max-sm:bottom-4 max-sm:left-8 z-10">
            <h1 className="text-[#454545] text-[42px] font-bold max-md:text-[32px] max-sm:text-2xl bg-white px-5 py-3 rounded-[28px]">
              {t("ourGallery")}{" "}
              <span className="text-[#DCB481]">
                {t("galleryHighlight")}
              </span>
            </h1>
          </div>
        </section>

        {/* ================================
            GALLERY
        ================================= */}
        <section className="w-full px-8 py-24 max-md:px-5 max-sm:px-4 max-md:py-16 max-sm:py-12">
          <div className="max-w-6xl mx-auto">

            {/* Header */}
            <div className="text-center mb-16">
              <h2 className="text-[#454545] text-[42px] font-bold max-md:text-[32px] max-sm:text-2xl mb-4">
                {t("ourProjects")}{" "}
                <span className="text-[#DCB481]">
                  {t("projectsHighlight")}
                </span>
              </h2>

              <p className="text-[#454545] text-lg font-normal leading-[26.28px] max-sm:text-base max-w-3xl mx-auto">
                {t("galleryDescription")}
              </p>
            </div>

            {/* Loading */}
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-[#DCB481]" />
              </div>
            ) : images.length === 0 ? (
              <div className="text-center py-20 text-[#454545]">
                No images available.
              </div>
            ) : (
              <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-4">
                {images.map((image, index) => {
                  const thumbnailUrl = getOptimizedImageUrl(
                    image.image_url,
                    800,
                    75
                  );

                  return (
                    <Dialog key={image.id}>
                      <DialogTrigger asChild>
                        <div className="group relative overflow-hidden rounded-[16px] cursor-pointer break-inside-avoid mb-4">

                          {/* Thumbnail */}
                          <img
                            src={thumbnailUrl}
                            alt={image.title || "Gallery image"}
                            className="block w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105"
                            loading={index < 3 ? "eager" : "lazy"}
                            fetchPriority={
                              index === 0 ? "high" : "auto"
                            }
                            decoding="async"
                            onError={(e) => {
                              const img = e.currentTarget;

                              if (!img.dataset.error) {
                                img.dataset.error = "true";
                                img.src = "/placeholder.svg";
                              }
                            }}
                          />

                          {/* Hover overlay */}
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 pointer-events-none" />

                          {/* Title */}
                          {(image.title || image.description) && (
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-4 pointer-events-none">
                              {image.title && (
                                <h3 className="text-white font-semibold text-sm">
                                  {image.title}
                                </h3>
                              )}

                              {image.description && (
                                <p className="text-white/80 text-xs mt-1">
                                  {image.description}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </DialogTrigger>

                      {/* ================================
                          FULLSCREEN IMAGE
                      ================================= */}
                      <DialogContent className="max-w-[95vw] max-h-[95vh] w-auto h-auto p-0 border-0 bg-black/90 overflow-hidden">

                        <div className="flex items-center justify-center w-full h-full max-h-[95vh]">
                          <img
                            src={image.image_url}
                            alt={image.title || "Gallery image"}
                            className="max-w-[95vw] max-h-[95vh] w-auto h-auto object-contain"
                            loading="eager"
                            decoding="async"
                          />
                        </div>

                      </DialogContent>
                    </Dialog>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ================================
            FAQ + FOOTER
        ================================= */}
        <div className="flex flex-col items-start w-full bg-[#F3F0E7] px-8 max-sm:px-4">
          <FAQ />
          <Footer />
        </div>
      </div>
    </div>
  );
};

export default Gallery;