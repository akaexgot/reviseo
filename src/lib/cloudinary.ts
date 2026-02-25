import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
    cloud_name: import.meta.env.CLOUDINARY_CLOUD_NAME,
    api_key: import.meta.env.CLOUDINARY_API_KEY,
    api_secret: import.meta.env.CLOUDINARY_API_SECRET,
});

export interface UploadResult {
    url: string;
    publicId: string;
    width: number;
    height: number;
    format: string;
    bytes: number;
}

export interface UploadOptions {
    folder?: string;
    transformation?: Record<string, any>[];
    resourceType?: 'image' | 'video' | 'raw' | 'auto';
}

/**
 * Upload a file to Cloudinary
 */
export async function uploadToCloudinary(
    file: Buffer | string,
    options: UploadOptions = {}
): Promise<UploadResult> {
    const {
        folder = 'reviseo',
        transformation,
        resourceType = 'auto'
    } = options;

    return new Promise((resolve, reject) => {
        const uploadOptions: Record<string, any> = {
            folder: `reviseo/${folder}`,
            resource_type: resourceType,
        };

        if (transformation) {
            uploadOptions.transformation = transformation;
        }

        // If file is a Buffer, we need to use upload_stream
        if (Buffer.isBuffer(file)) {
            const uploadStream = cloudinary.uploader.upload_stream(
                uploadOptions,
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else if (result) {
                        resolve({
                            url: result.secure_url,
                            publicId: result.public_id,
                            width: result.width,
                            height: result.height,
                            format: result.format,
                            bytes: result.bytes,
                        });
                    }
                }
            );
            uploadStream.end(file);
        } else {
            // If file is a URL or base64 string
            cloudinary.uploader.upload(file, uploadOptions, (error, result) => {
                if (error) {
                    reject(error);
                } else if (result) {
                    resolve({
                        url: result.secure_url,
                        publicId: result.public_id,
                        width: result.width,
                        height: result.height,
                        format: result.format,
                        bytes: result.bytes,
                    });
                }
            });
        }
    });
}

/**
 * Delete a file from Cloudinary
 */
export async function deleteFromCloudinary(publicId: string): Promise<void> {
    return new Promise((resolve, reject) => {
        cloudinary.uploader.destroy(publicId, (error, result) => {
            if (error) {
                reject(error);
            } else {
                resolve();
            }
        });
    });
}

/**
 * Generate optimized image URL with transformations
 */
export function getOptimizedImageUrl(
    publicId: string,
    options: {
        width?: number;
        height?: number;
        quality?: string | number;
        format?: string;
        crop?: string;
    } = {}
): string {
    const {
        width,
        height,
        quality = 'auto',
        format = 'auto',
        crop = 'fill'
    } = options;

    const transformations: string[] = [];

    if (width) transformations.push(`w_${width}`);
    if (height) transformations.push(`h_${height}`);
    transformations.push(`q_${quality}`);
    transformations.push(`f_${format}`);
    if (width || height) transformations.push(`c_${crop}`);

    return cloudinary.url(publicId, {
        transformation: transformations.join(',')
    });
}

/**
 * Get a responsive image srcset
 */
export function getResponsiveSrcSet(
    publicId: string,
    widths: number[] = [320, 640, 960, 1280, 1920]
): string {
    return widths
        .map(w => `${getOptimizedImageUrl(publicId, { width: w })} ${w}w`)
        .join(', ');
}

export { cloudinary };
