#import <AVFoundation/AVFoundation.h>
#import <AppKit/AppKit.h>
#import <Foundation/Foundation.h>

int main(int argc, const char *argv[]) {
  @autoreleasepool {
    if (argc < 3) {
      fprintf(stderr, "Usage: extract-video-frames <video> <output-directory>\n");
      return 2;
    }

    NSString *inputPath = [NSString stringWithUTF8String:argv[1]];
    NSString *outputPath = [NSString stringWithUTF8String:argv[2]];
    [[NSFileManager defaultManager] createDirectoryAtPath:outputPath
                              withIntermediateDirectories:YES
                                               attributes:nil
                                                    error:nil];

    AVURLAsset *asset = [AVURLAsset URLAssetWithURL:[NSURL fileURLWithPath:inputPath] options:nil];
    Float64 duration = CMTimeGetSeconds(asset.duration);
    if (!isfinite(duration) || duration <= 0) {
      fprintf(stderr, "Unable to read video duration.\n");
      return 3;
    }

    AVAssetTrack *track = [[asset tracksWithMediaType:AVMediaTypeVideo] firstObject];
    CGSize size = CGSizeApplyAffineTransform(track.naturalSize, track.preferredTransform);
    printf("duration=%.3f\n", duration);
    printf("displaySize=%dx%d\n", (int)fabs(size.width), (int)fabs(size.height));
    printf("nominalFrameRate=%.3f\n", track.nominalFrameRate);

    AVAssetImageGenerator *generator = [[AVAssetImageGenerator alloc] initWithAsset:asset];
    generator.appliesPreferredTrackTransform = YES;
    generator.maximumSize = CGSizeMake(720, 720);
    generator.requestedTimeToleranceBefore = kCMTimeZero;
    generator.requestedTimeToleranceAfter = kCMTimeZero;

    Float64 startTime = argc >= 4 ? atof(argv[3]) : 0;
    Float64 endTime = argc >= 5 ? atof(argv[4]) : duration;
    NSInteger frameCount = argc >= 6 ? MAX(2, atoi(argv[5])) : 20;
    startTime = MAX(0, MIN(startTime, duration));
    endTime = MAX(startTime, MIN(endTime, duration));
    for (NSInteger index = 0; index < frameCount; index++) {
      Float64 seconds = startTime + (endTime - startTime) * index / (frameCount - 1);
      CMTime requested = CMTimeMakeWithSeconds(seconds, 600);
      NSError *error = nil;
      CGImageRef image = [generator copyCGImageAtTime:requested actualTime:nil error:&error];
      if (!image) {
        fprintf(stderr, "Frame %ld failed: %s\n", (long)index, error.localizedDescription.UTF8String);
        continue;
      }
      NSBitmapImageRep *bitmap = [[NSBitmapImageRep alloc] initWithCGImage:image];
      NSData *png = [bitmap representationUsingType:NSBitmapImageFileTypePNG properties:@{}];
      NSString *filename = [NSString stringWithFormat:@"frame-%02ld-%06.2f.png", (long)index, seconds];
      [png writeToFile:[outputPath stringByAppendingPathComponent:filename] atomically:YES];
      printf("%s\n", filename.UTF8String);
      CGImageRelease(image);
    }
  }
  return 0;
}
