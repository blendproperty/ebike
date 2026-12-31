import json
from notify import summary


def check(*messages, now=120000, previous=0):
    return summary([json.dumps(dict(MESSAGE=m, __REALTIME_TIMESTAMP=119000000))
                    for m in messages], now, previous)


ok = ['1883 MQTT OK', '8883 MQTT OK']
assert check(*ok)['health'] == 'ok'
assert check(*ok, now=300000)['health'] == 'guard'
assert check(*ok, '1883 FAILED timeout')['health'] == '1883'
assert check(*ok, '8883 FAILED timeout', '1883 FAILED timeout')['health'] == 'both'
assert check('1883 start broker', *ok)['attempt']
assert not check('1883 start broker', *ok, previous=119000)['attempt']
print('Guard journal summary tests passed')
