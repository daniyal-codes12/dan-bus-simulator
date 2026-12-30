import com.android.apksig.*;
import java.io.*;
import java.util.*;
import java.security.*;
import java.security.cert.X509Certificate;
public class Sign{
 public static void main(String[] args)throws Exception{
 KeyStore k=KeyStore.getInstance("PKCS12");char[] pass=System.getenv("PASS").toCharArray();
 k.load(new FileInputStream("test.p12"),pass);
 ApkSigner.SignerConfig cfg=new ApkSigner.SignerConfig.Builder("dan",(PrivateKey)k.getKey("dan",pass),List.of((X509Certificate)k.getCertificate("dan"))).build();
 File f=new File("DAN-Bus.apk");
 new ApkSigner.Builder(List.of(cfg)).setInputApk(new File("unsigned.apk")).setOutputApk(f).setV4SigningEnabled(false).build().sign();
 ApkVerifier.Result r=new ApkVerifier.Builder(f).build().verify();
 System.out.println("Verified "+r.isVerified()+" v2 "+r.isVerifiedUsingV2Scheme()+" v3 "+r.isVerifiedUsingV3Scheme()+" "+r.getErrors());
 if(!r.isVerified())throw new IOException();
 }}
