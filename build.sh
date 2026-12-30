set -e
mkdir -p assets classes
cp ../public/index.html assets/index.html
./aapt2 compile --dir res -o res.zip
./aapt2 link -I android.jar --manifest AndroidManifest.xml -A assets -o unsigned.apk res.zip
java -jar ecj.jar -proc:none -8 -cp android.jar -d classes Race.java
java -cp r8.jar com.android.tools.r8.D8 --min-api 26 --lib android.jar --output . classes/com/daniyalchanna/danbus/*.class
python -c "import zipfile;zipfile.ZipFile('unsigned.apk','a',zipfile.ZIP_DEFLATED).write('classes.dex')"
java -jar ecj.jar -proc:none -17 -cp sign.jar Sign.java
export PASS=$(openssl rand -hex 24)
keytool -genkeypair -keystore test.p12 -storepass:env PASS -alias dan -keyalg RSA -keysize 2048 -validity 3650 -dname 'CN=DAN Bus Local Test'
java -cp .:sign.jar Sign
