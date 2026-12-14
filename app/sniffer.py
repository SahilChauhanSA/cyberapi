from scapy.all import sniff
from scapy.layers.inet import IP



def packet_callback(packet):

    if IP in packet:

        src_ip = packet[IP].src
        dst_ip = packet[IP].dst

        packet_size = len(packet)

        print("\n Packet captured:")

        print(f" Source IP: {src_ip}")
        print(f" Destination IP: {dst_ip}")
        print(f" Packet Size: {packet_size} bytes")


print("Monitoring network...")

sniff(
    prn=packet_callback,
    store=False
)