package org.rescuemesh.app;

import android.annotation.SuppressLint;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCallback;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattServer;
import android.bluetooth.BluetoothGattServerCallback;
import android.bluetooth.BluetoothGattService;
import android.bluetooth.BluetoothManager;
import android.bluetooth.BluetoothProfile;
import android.bluetooth.le.AdvertiseCallback;
import android.bluetooth.le.AdvertiseData;
import android.bluetooth.le.AdvertiseSettings;
import android.bluetooth.le.BluetoothLeAdvertiser;
import android.bluetooth.le.BluetoothLeScanner;
import android.bluetooth.le.ScanCallback;
import android.bluetooth.le.ScanFilter;
import android.bluetooth.le.ScanResult;
import android.bluetooth.le.ScanSettings;
import android.content.Context;
import android.os.ParcelUuid;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import android.util.Log;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.nio.charset.StandardCharsets;
import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.KeyStore;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.ECGenParameterSpec;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@CapacitorPlugin(name = "RescueMesh")
public class RescueMeshPlugin extends Plugin {

    private static final String TAG = "RescueMeshPlugin";
    private static final String KEY_ALIAS = "RescueMeshIdentity";
    
    // UUIDs for BLE Service and Characteristic
    private static final UUID MESH_SERVICE_UUID = UUID.fromString("c90c91bd-e1bd-4228-b0a7-68ab141158d6");
    private static final UUID MESH_CHAR_UUID = UUID.fromString("e57467c6-7a70-4cc8-8e62-c8201a09d0bb");

    private BluetoothManager bluetoothManager;
    private BluetoothAdapter bluetoothAdapter;
    private BluetoothLeAdvertiser advertiser;
    private BluetoothLeScanner scanner;
    private BluetoothGattServer gattServer;

    @Override
    public void load() {
        bluetoothManager = (BluetoothManager) getContext().getSystemService(Context.BLUETOOTH_SERVICE);
        if (bluetoothManager != null) {
            bluetoothAdapter = bluetoothManager.getAdapter();
        }
        generateKeypairIfNotExists();
    }

    private void generateKeypairIfNotExists() {
        try {
            KeyStore keyStore = KeyStore.getInstance("AndroidKeyStore");
            keyStore.load(null);
            if (!keyStore.containsAlias(KEY_ALIAS)) {
                KeyPairGenerator kpg = KeyPairGenerator.getInstance(
                        KeyProperties.KEY_ALGORITHM_EC, "AndroidKeyStore");
                kpg.initialize(new KeyGenParameterSpec.Builder(
                        KEY_ALIAS,
                        KeyProperties.PURPOSE_SIGN | KeyProperties.PURPOSE_VERIFY)
                        .setAlgorithmParameterSpec(new ECGenParameterSpec("secp256r1"))
                        .setDigests(KeyProperties.DIGEST_SHA256)
                        .build());
                kpg.generateKeyPair();
                Log.i(TAG, "New EC Keypair generated in AndroidKeyStore.");
            }
        } catch (Exception e) {
            Log.e(TAG, "Failed to generate Keystore keys", e);
        }
    }

    @PluginMethod
    public void getPublicKey(PluginCall call) {
        try {
            KeyStore keyStore = KeyStore.getInstance("AndroidKeyStore");
            keyStore.load(null);
            PublicKey pubKey = keyStore.getCertificate(KEY_ALIAS).getPublicKey();
            String b64 = Base64.encodeToString(pubKey.getEncoded(), Base64.NO_WRAP);
            JSObject ret = new JSObject();
            ret.put("publicKey", b64);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Failed to get public key", e);
        }
    }

    @PluginMethod
    public void signData(PluginCall call) {
        String data = call.getString("data");
        if (data == null) {
            call.reject("Data is required");
            return;
        }
        try {
            KeyStore keyStore = KeyStore.getInstance("AndroidKeyStore");
            keyStore.load(null);
            PrivateKey privateKey = (PrivateKey) keyStore.getKey(KEY_ALIAS, null);
            Signature s = Signature.getInstance("SHA256withECDSA");
            s.initSign(privateKey);
            s.update(data.getBytes(StandardCharsets.UTF_8));
            byte[] signature = s.sign();
            
            JSObject ret = new JSObject();
            ret.put("signature", Base64.encodeToString(signature, Base64.NO_WRAP));
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("Signing failed", e);
        }
    }

    @SuppressLint("MissingPermission")
    @PluginMethod
    public void startBle(PluginCall call) {
        if (bluetoothAdapter == null || !bluetoothAdapter.isEnabled()) {
            call.reject("Bluetooth is not enabled or available");
            return;
        }
        
        try {
            // Start GATT Server
            gattServer = bluetoothManager.openGattServer(getContext(), gattServerCallback);
            BluetoothGattService service = new BluetoothGattService(MESH_SERVICE_UUID, BluetoothGattService.SERVICE_TYPE_PRIMARY);
            BluetoothGattCharacteristic characteristic = new BluetoothGattCharacteristic(
                    MESH_CHAR_UUID,
                    BluetoothGattCharacteristic.PROPERTY_WRITE | BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE,
                    BluetoothGattCharacteristic.PERMISSION_WRITE
            );
            service.addCharacteristic(characteristic);
            gattServer.addService(service);

            // Start Advertising
            advertiser = bluetoothAdapter.getBluetoothLeAdvertiser();
            if (advertiser != null) {
                AdvertiseSettings settings = new AdvertiseSettings.Builder()
                        .setAdvertiseMode(AdvertiseSettings.ADVERTISE_MODE_LOW_LATENCY)
                        .setConnectable(true)
                        .setTimeout(0)
                        .setTxPowerLevel(AdvertiseSettings.ADVERTISE_TX_POWER_HIGH)
                        .build();

                AdvertiseData data = new AdvertiseData.Builder()
                        .setIncludeDeviceName(false)
                        .addServiceUuid(new ParcelUuid(MESH_SERVICE_UUID))
                        .build();

                advertiser.startAdvertising(settings, data, advertiseCallback);
            }

            // Start Scanning
            scanner = bluetoothAdapter.getBluetoothLeScanner();
            if (scanner != null) {
                ScanSettings settings = new ScanSettings.Builder()
                        .setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY)
                        .build();

                List<ScanFilter> filters = new ArrayList<>();
                filters.add(new ScanFilter.Builder().setServiceUuid(new ParcelUuid(MESH_SERVICE_UUID)).build());

                scanner.startScan(filters, settings, scanCallback);
            }

            call.resolve();
        } catch (Exception e) {
            call.reject("Failed to start BLE", e);
        }
    }

    @SuppressLint("MissingPermission")
    @PluginMethod
    public void stopBle(PluginCall call) {
        try {
            if (scanner != null) {
                scanner.stopScan(scanCallback);
                scanner = null;
            }
            if (advertiser != null) {
                advertiser.stopAdvertising(advertiseCallback);
                advertiser = null;
            }
            if (gattServer != null) {
                gattServer.close();
                gattServer = null;
            }
            call.resolve();
        } catch (Exception e) {
            call.reject("Failed to stop BLE", e);
        }
    }

    // Since this is a hackathon prototype, we will just connect to nearby discovered devices 
    // and write the packet to their characteristics if broadcastPacket is called.
    @SuppressLint("MissingPermission")
    @PluginMethod
    public void broadcastPacket(PluginCall call) {
        String packetJson = call.getString("packet");
        if (packetJson == null) {
            call.reject("Packet is required");
            return;
        }

        // To keep this prototype simple, we will connect and write to all recently seen devices in our cache.
        // In a full implementation, we'd manage connections better.
        for (BluetoothDevice device : discoveredDevices) {
            try {
                BluetoothGatt gatt = device.connectGatt(getContext(), false, new BluetoothGattCallback() {
                    @Override
                    public void onConnectionStateChange(BluetoothGatt gatt, int status, int newState) {
                        if (newState == BluetoothProfile.STATE_CONNECTED) {
                            gatt.discoverServices();
                        } else if (newState == BluetoothProfile.STATE_DISCONNECTED) {
                            gatt.close();
                        }
                    }

                    @Override
                    public void onServicesDiscovered(BluetoothGatt gatt, int status) {
                        if (status == BluetoothGatt.GATT_SUCCESS) {
                            BluetoothGattService service = gatt.getService(MESH_SERVICE_UUID);
                            if (service != null) {
                                BluetoothGattCharacteristic characteristic = service.getCharacteristic(MESH_CHAR_UUID);
                                if (characteristic != null) {
                                    // Handle MTU fragmentation internally if packet > 20 bytes (BLE 4.0 default).
                                    // For simplicity in this demo plugin, we assume MTU has been negotiated or payload fits,
                                    // but we should set MTU higher first.
                                    gatt.requestMtu(512); 
                                }
                            }
                        }
                    }
                    
                    @Override
                    public void onMtuChanged(BluetoothGatt gatt, int mtu, int status) {
                        if (status == BluetoothGatt.GATT_SUCCESS) {
                            BluetoothGattService service = gatt.getService(MESH_SERVICE_UUID);
                            if (service != null) {
                                BluetoothGattCharacteristic characteristic = service.getCharacteristic(MESH_CHAR_UUID);
                                if (characteristic != null) {
                                    characteristic.setWriteType(BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE);
                                    byte[] bytes = packetJson.getBytes(StandardCharsets.UTF_8);
                                    characteristic.setValue(bytes);
                                    gatt.writeCharacteristic(characteristic);
                                }
                            }
                        }
                    }

                    @Override
                    public void onCharacteristicWrite(BluetoothGatt gatt, BluetoothGattCharacteristic characteristic, int status) {
                        // Disconnect after writing
                        gatt.disconnect();
                    }
                });
            } catch (Exception e) {
                Log.e(TAG, "Failed to broadcast to " + device.getAddress(), e);
            }
        }
        
        call.resolve();
    }

    private final List<BluetoothDevice> discoveredDevices = new ArrayList<>();

    private final ScanCallback scanCallback = new ScanCallback() {
        @Override
        public void onScanResult(int callbackType, ScanResult result) {
            BluetoothDevice device = result.getDevice();
            if (!discoveredDevices.contains(device)) {
                discoveredDevices.add(device);
            }
            JSObject ret = new JSObject();
            ret.put("id", device.getAddress());
            ret.put("rssi", result.getRssi());
            notifyListeners("onNodeDiscovered", ret);
        }
    };

    private final AdvertiseCallback advertiseCallback = new AdvertiseCallback() {
        @Override
        public void onStartSuccess(AdvertiseSettings settingsInEffect) {
            Log.i(TAG, "BLE Advertising started successfully");
        }
        @Override
        public void onStartFailure(int errorCode) {
            Log.e(TAG, "BLE Advertising failed: " + errorCode);
        }
    };

    private final BluetoothGattServerCallback gattServerCallback = new BluetoothGattServerCallback() {
        @Override
        public void onConnectionStateChange(BluetoothDevice device, int status, int newState) {
            super.onConnectionStateChange(device, status, newState);
        }

        @Override
        public void onCharacteristicWriteRequest(BluetoothDevice device, int requestId, BluetoothGattCharacteristic characteristic, boolean preparedWrite, boolean responseNeeded, int offset, byte[] value) {
            super.onCharacteristicWriteRequest(device, requestId, characteristic, preparedWrite, responseNeeded, offset, value);
            if (MESH_CHAR_UUID.equals(characteristic.getUuid())) {
                String packetJson = new String(value, StandardCharsets.UTF_8);
                JSObject ret = new JSObject();
                ret.put("packet", packetJson);
                notifyListeners("onPacketReceived", ret);
                
                if (responseNeeded && gattServer != null) {
                    gattServer.sendResponse(device, requestId, BluetoothGatt.GATT_SUCCESS, offset, value);
                }
            }
        }
    };
}
