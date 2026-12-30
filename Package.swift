// swift-tools-version: 6.0
import PackageDescription

// React Native's SwiftPM autolinker exposes this package through
// ios/build/generated/autolinking/libs/ReactNativePing. These paths resolve
// from that alias to the app-generated React Native and codegen packages.
let package = Package(
    name: "ReactNativePing",
    platforms: [.iOS("15.1")],
    products: [
        .library(name: "ReactNativePing", targets: ["ReactNativePing"]),
    ],
    dependencies: [
        .package(name: "ReactNative", path: "../../../../xcframeworks"),
        .package(name: "React-GeneratedCode", path: "../../../ios"),
    ],
    targets: [
        .target(
            name: "ReactNativePing",
            dependencies: [
                .product(name: "ReactHeaders", package: "ReactNative"),
                .product(name: "ReactNativeHeaders", package: "ReactNative"),
                .product(name: "ReactNativeDependenciesHeaders", package: "ReactNative"),
                .product(name: "ReactAppHeaders", package: "React-GeneratedCode"),
            ],
            path: ".",
            sources: [
                "ios/RNReactNativePing.m",
                "ios/LHNetwork/LHNetwork.m",
                "ios/GBPing/GBPing.m",
                "ios/GBPing/GBPingSummary.m",
                "ios/RNReactNativePing.h",
                "ios/LHNetwork/LHDefinition.h",
                "ios/LHNetwork/LHNetwork.h",
                "ios/GBPing/GBPing.h",
                "ios/GBPing/GBPingSummary.h",
                "ios/GBPing/ICMPHeader.h",
            ],
            publicHeadersPath: "ios",
            cSettings: [
                .headerSearchPath("ios"),
                .headerSearchPath("ios/GBPing"),
                .headerSearchPath("ios/LHNetwork"),
            ],
            linkerSettings: [
                .linkedFramework("UIKit"),
                .linkedFramework("Foundation"),
                .linkedFramework("CoreGraphics"),
            ]
        ),
    ]
)
