<script setup>
    import { Carousel } from "bootstrap";
    import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
    import { pickFeatured } from "../lib/featured.js";
    import { listActive } from "../lib/products.js";
    import ProductCard from "./ProductCard.vue";

    // The 3 newest active products as an auto-playing carousel, one card per slide.
    // On an error or no products the section stays hidden.
    const featured = ref([]);
    const carouselEl = ref(null);
    const playing = ref(false);
    const hasSlides = computed(() => featured.value.length > 1);

    let carousel = null;
    let focusInside = false;
    let removeListeners = () => {};

    // Bootstrap resumes by itself after hover, focus and touch. Keep a pause that the visitor chose,
    // and a pause while focus is inside, in force.
    // Runs after Bootstrap's own handlers for the same event (they may call cycle()).
    function holdIfNeeded() {
        setTimeout(() => {
            if (carousel && (!playing.value || focusInside)) {
                carousel.pause();
            }
        }, 0);
    }

    function onFocusIn() {
        focusInside = true;
        carousel?.pause();
    }

    function onFocusOut(event) {
        if (carouselEl.value?.contains(event.relatedTarget)) {
            return;
        }

        focusInside = false;

        if (playing.value) {
            carousel?.cycle();
        }
    }

    function previous() {
        carousel?.prev();
    }

    function next() {
        carousel?.next();
    }

    function goTo(index) {
        carousel?.to(index);
    }

    function togglePlaying() {
        if (!carousel) {
            return;
        }

        playing.value = !playing.value;

        if (playing.value) {
            // An explicit Play wins over the pause for focus that is still on the button.
            focusInside = false;
            carousel.cycle();
        } else {
            carousel.pause();
        }
    }

    onMounted(async () => {
        try {
            featured.value = pickFeatured(await listActive());
        } catch {
            featured.value = [];
        }

        await nextTick();

        const el = carouselEl.value;

        // One product (or none): nothing to play.
        if (!el || !hasSlides.value) {
            return;
        }

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        carousel = Carousel.getOrCreateInstance(el, {
            interval: 5000,
            ride: "carousel",
            pause: "hover",
            wrap: true,
        });

        if (reduceMotion) {
            carousel.pause();
        } else {
            playing.value = true;
            carousel.cycle();
        }

        el.addEventListener("mouseleave", holdIfNeeded);
        el.addEventListener("slid.bs.carousel", holdIfNeeded);
        el.addEventListener("focusin", onFocusIn);
        el.addEventListener("focusout", onFocusOut);

        removeListeners = () => {
            el.removeEventListener("mouseleave", holdIfNeeded);
            el.removeEventListener("slid.bs.carousel", holdIfNeeded);
            el.removeEventListener("focusin", onFocusIn);
            el.removeEventListener("focusout", onFocusOut);
        };
    });

    onBeforeUnmount(() => {
        removeListeners();
        carousel?.dispose();
        carousel = null;
    });
</script>

<template>
    <section v-if="featured.length" class="cm-featured" aria-labelledby="featured-title">
        <h2 id="featured-title" class="h-anton cm-catalog-title">Featured Products</h2>
        <div
            v-if="hasSlides"
            id="featured-carousel"
            ref="carouselEl"
            class="carousel slide cm-carousel"
            aria-roledescription="carousel"
            aria-label="Featured Products"
        >
            <div class="carousel-inner">
                <div
                    v-for="(product, index) in featured"
                    :key="product._id"
                    class="carousel-item"
                    :class="{ active: index === 0 }"
                    role="group"
                    aria-roledescription="slide"
                    :aria-label="`${index + 1} of ${featured.length}`"
                >
                    <ProductCard :product="product" />
                </div>
            </div>
            <button
                type="button"
                class="carousel-control-prev cm-carousel-arrow"
                @click.stop="previous"
            >
                <i class="bi bi-chevron-left" aria-hidden="true"></i>
                <span class="visually-hidden">Previous</span>
            </button>
            <button
                type="button"
                class="carousel-control-next cm-carousel-arrow"
                @click.stop="next"
            >
                <i class="bi bi-chevron-right" aria-hidden="true"></i>
                <span class="visually-hidden">Next</span>
            </button>
            <div class="cm-carousel-bar">
                <div class="carousel-indicators cm-carousel-dots">
                    <button
                        v-for="(product, index) in featured"
                        :key="product._id"
                        type="button"
                        class="cm-carousel-dot"
                        :class="{ active: index === 0 }"
                        :data-bs-slide-to="index"
                        :aria-label="`Slide ${index + 1}`"
                        :aria-current="index === 0 ? 'true' : null"
                        @click.stop="goTo(index)"
                    ></button>
                </div>
                <button
                    type="button"
                    class="btn btn-secondary cm-carousel-toggle"
                    :aria-label="playing ? 'Pause slideshow' : 'Play slideshow'"
                    @click="togglePlaying"
                >
                    <i
                        class="bi"
                        :class="playing ? 'bi-pause-fill' : 'bi-play-fill'"
                        aria-hidden="true"
                    ></i>
                    <span aria-hidden="true">{{ playing ? "Pause" : "Play" }}</span>
                </button>
            </div>
        </div>
        <div v-else class="cm-carousel">
            <ProductCard :product="featured[0]" />
        </div>
    </section>
</template>
