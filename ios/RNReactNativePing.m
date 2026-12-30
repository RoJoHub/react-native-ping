
#import "RNReactNativePing.h"
#import "GBPing.h"
#import "LHNetwork.h"
#import "LHDefinition.h"

@interface RNReactNativePing ()
@property (nonatomic,strong) dispatch_queue_t queue;
@end

@implementation RNReactNativePing


RCT_EXPORT_MODULE()
- (dispatch_queue_t)methodQueue
{
    if (!_queue) {
        _queue = dispatch_queue_create("com.pomato.React.RNReactNativePing", DISPATCH_QUEUE_SERIAL);
    }
    return _queue;
}

RCT_EXPORT_METHOD(
                  start:(NSString *)ipAddress
                  option:(NSDictionary *)option
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject
                  ) {
    __block GBPing * ping = [[GBPing alloc] init];
    ping.timeout = 1.0;
    ping.payloadSize = 56;
    ping.pingPeriod = 0.9;
    ping.host = ipAddress;
    NSNumber *nsTimeout = option[@"timeout"];
    unsigned long long timeout = 1000.0;
    if (nsTimeout) {
        timeout = nsTimeout.unsignedLongLongValue;
        // GBPing.timeout is an NSTimeInterval in seconds; the JS API accepts ms.
        ping.timeout = (NSTimeInterval)timeout / 1000.0;
    }
    
    NSNumber *nsPayloadSize = option[@"payloadSize"];
    if (nsPayloadSize) {
        unsigned long long payloadSize = nsPayloadSize.unsignedLongLongValue;
        ping.payloadSize = payloadSize;
    }
    __block BOOL callbackCalled = NO;
    void (^finish)(NSNumber *, NSError *) = ^(NSNumber *result, NSError *error) {
        // GBPing invokes success and failure callbacks on different threads.
        // Serialize the one-shot state and Promise settlement on methodQueue.
        dispatch_async(_queue, ^{
            if (callbackCalled) {
                return;
            }
            callbackCalled = YES;

            GBPing *activePing = ping;
            ping = nil;
            [activePing stop];

            if (error) {
                reject(@(error.code).stringValue, error.domain, error);
            } else {
                resolve(result);
            }
        });
    };

    [ping setupWithBlock:^(BOOL success, NSError *_Nullable err) {
        if (!success) {
            finish(nil, err);
            return;
        }
        [ping startPingingWithBlock:^(GBPingSummary *summary) {
            NSNumber *rttMilliseconds = @((NSInteger)(summary.rtt * 1000));
            finish(rttMilliseconds, nil);
        } fail:^(NSError *_Nonnull error) {
            finish(nil, error);
        }];
        dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(timeout * NSEC_PER_MSEC)), _queue, ^{
            if (callbackCalled) {
                return;
            }
            DEFINE_NSError(timeoutError,PingUtil_Message_Timeout)
            finish(nil, timeoutError);
        });
    }];
}
RCT_REMAP_METHOD(
                 getTrafficStats,
                 resolver:(RCTPromiseResolveBlock)resolve
                 rejecter:(RCTPromiseRejectBlock)reject
                 ) {
    // Prevent multiple calls from causing data confusion
    LHNetwork *instance = [[LHNetwork alloc]init];
    
    [instance checkNetworkflow];
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(1 * NSEC_PER_SEC)), _queue, ^{
        [instance checkNetworkflow];
        
        NSString *receivedNetworkSpeed = instance.receivedNetworkSpeed;
        NSString *receivedNetworkTotal = instance.receivedNetworkTotal;
        NSString *sendNetworkSpeed = instance.sendNetworkSpeed;
        NSString *sendNetworkTotal = instance.sendNetworkTotal;
        resolve(@{
                  @"receivedNetworkSpeed": receivedNetworkSpeed,
                  @"receivedNetworkTotal": receivedNetworkTotal,
                  @"sendNetworkSpeed": sendNetworkSpeed,
                  @"sendNetworkTotal": sendNetworkTotal
                  });
    });
}
@end
