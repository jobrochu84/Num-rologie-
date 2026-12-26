plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.jonathanbrochu.boussole"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.jonathanbrochu.boussole"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    signingConfigs {
        create("release") {
            val ksPath = System.getenv("BOUSSOLE_KEYSTORE_PATH")
                ?: "${rootProject.projectDir}/boussole-release.jks"
            val ksFile = file(ksPath)
            if (ksFile.exists()) {
                storeFile = ksFile
                storePassword = System.getenv("BOUSSOLE_STORE_PASSWORD") ?: "boussole2026"
                keyAlias = System.getenv("BOUSSOLE_KEY_ALIAS") ?: "boussole"
                keyPassword = System.getenv("BOUSSOLE_KEY_PASSWORD") ?: "boussole2026"
                enableV1Signing = true
                enableV2Signing = true
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            isShrinkResources = false
            val ksPath = System.getenv("BOUSSOLE_KEYSTORE_PATH")
                ?: "${rootProject.projectDir}/boussole-release.jks"
            if (file(ksPath).exists()) {
                signingConfig = signingConfigs.getByName("release")
            }
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            applicationIdSuffix = ".debug"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    dependenciesInfo {
        includeInApk = false
        includeInBundle = false
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
}
