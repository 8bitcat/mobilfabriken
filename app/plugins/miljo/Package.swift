// swift-tools-version: 5.9
// Miljöslingorna i app-skalet (Console Empire 1.2): pekar ut mappen miljo/ i appens rot, där ios-linux/forbered.sh lägger
// Sonniss-filerna (utanför spelpaketet, så att de finns kvar efter självuppdateringar). js/core/miljo.js hämtar dem därifrån.
import PackageDescription

let package = Package(
    name: "EightbitMiljo",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "EightbitMiljo", targets: ["MiljoPlugin"])
    ],
    dependencies: [
        .package(url: "https://github.com/ionic-team/capacitor-swift-pm.git", from: "8.0.0")
    ],
    targets: [
        .target(
            name: "MiljoPlugin",
            dependencies: [
                .product(name: "Capacitor", package: "capacitor-swift-pm"),
                .product(name: "Cordova", package: "capacitor-swift-pm")
            ],
            path: "ios/Sources/MiljoPlugin")
    ]
)
