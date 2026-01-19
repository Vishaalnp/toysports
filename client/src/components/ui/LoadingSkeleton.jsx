import React from 'react';

export const SkeletonBox = ({ className = "", width = "100%", height = "20px" }) => (
    <div
        className={`bg-gray-200 rounded animate-pulse ${className}`}
        style={{ width, height }}
    />
);

export const SkeletonText = ({ lines = 3, className = "" }) => (
    <div className={`space-y-3 ${className}`}>
        {[...Array(lines)].map((_, i) => (
            <SkeletonBox
                key={i}
                height="16px"
                width={i === lines - 1 ? "80%" : "100%"}
            />
        ))}
    </div>
);

export const SkeletonImage = ({ className = "", rounded = "rounded-xl" }) => (
    <div className={`bg-gray-200 animate-pulse ${rounded} ${className}`} />
);

export const ProductCardSkeleton = () => (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 p-4">
        <SkeletonImage className="w-full h-56 mb-4" />
        <SkeletonBox height="12px" width="60px" className="mb-2" />
        <SkeletonBox height="20px" width="80%" className="mb-3" />
        <div className="flex items-center justify-between mt-4">
            <SkeletonBox height="24px" width="80px" />
            <SkeletonBox height="36px" width="36px" rounded="rounded-full" />
        </div>
    </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {[...Array(count)].map((_, i) => (
            <ProductCardSkeleton key={i} />
        ))}
    </div>
);

export default { SkeletonBox, SkeletonText, SkeletonImage, ProductCardSkeleton, ProductGridSkeleton };
